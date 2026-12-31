import Foundation
import CoreBluetooth
import Capacitor

/// Talks to Bluetooth LE OBD-II dongles that use the ELM327 command set
/// (Vgate iCar Pro BLE, Veepeak OBDCheck BLE, OBDLink CX, LELink and similar).
/// Classic-Bluetooth-only dongles can't connect to an iPhone; Apple doesn't allow it.
///
/// JS: scan() / stopScan() / connect({id}) / send({cmd, timeout}) / disconnect()
/// Events: "device" {id, name, rssi, likely}, "state" {state}, "disconnected" {}
@objc(ObdPlugin)
public class ObdPlugin: CAPPlugin, CAPBridgedPlugin, CBCentralManagerDelegate, CBPeripheralDelegate {
    public let identifier = "ObdPlugin"
    public let jsName = "Obd"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "scan", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopScan", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "connect", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "send", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "disconnect", returnType: CAPPluginReturnPromise)
    ]

    // Service IDs these dongles commonly use
    private let knownServices: [CBUUID] = ["FFF0", "FFE0", "18F0", "E7810A71-73AE-499D-8C15-FAA9AEF0C3F2", "BEEF"].map { CBUUID(string: $0) }
    private let nameHints = ["OBD", "ELM", "VGATE", "ICAR", "VEEPEAK", "VLINK", "V-LINK", "LELINK", "CARISTA", "KONNWEI", "OBDLINK", "BLE"]

    private var central: CBCentralManager?
    private var found: [UUID: CBPeripheral] = [:]
    private var peripheral: CBPeripheral?
    private var writeChar: CBCharacteristic?
    private var notifyChar: CBCharacteristic?
    private var pendingScan: CAPPluginCall?
    private var connectCall: CAPPluginCall?
    private var sendCall: CAPPluginCall?
    private var buffer = ""
    private var sendTimer: Timer?
    private var connectTimer: Timer?
    private var wantScan = false

    private func manager() -> CBCentralManager {
        if let c = central { return c }
        let c = CBCentralManager(delegate: self, queue: .main)
        central = c
        return c
    }

    private func stateName(_ s: CBManagerState) -> String {
        switch s {
        case .poweredOn: return "on"
        case .poweredOff: return "off"
        case .unauthorized: return "unauthorized"
        case .unsupported: return "unsupported"
        case .resetting: return "resetting"
        default: return "unknown"
        }
    }

    // MARK: JS methods

    @objc func scan(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let m = self.manager()
            self.wantScan = true
            if m.state == .poweredOn {
                self.startScan()
                call.resolve(["state": "on"])
            } else if m.state == .unknown || m.state == .resetting {
                self.pendingScan = call  // answered in centralManagerDidUpdateState
            } else {
                call.resolve(["state": self.stateName(m.state)])
            }
        }
    }

    private func startScan() {
        found.removeAll()
        central?.scanForPeripherals(withServices: nil, options: [CBCentralManagerScanOptionAllowDuplicatesKey: false])
    }

    @objc func stopScan(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.wantScan = false
            self.central?.stopScan()
            call.resolve()
        }
    }

    @objc func connect(_ call: CAPPluginCall) {
        guard let idStr = call.getString("id"), let uuid = UUID(uuidString: idStr) else {
            call.reject("No dongle picked.")
            return
        }
        DispatchQueue.main.async {
            let m = self.manager()
            m.stopScan()
            self.wantScan = false
            var p = self.found[uuid]
            if p == nil { p = m.retrievePeripherals(withIdentifiers: [uuid]).first }
            guard let per = p else {
                call.reject("That dongle isn't in range anymore. Search again.")
                return
            }
            self.cleanup(cancel: true)
            self.peripheral = per
            per.delegate = self
            self.connectCall = call
            self.connectTimer?.invalidate()
            self.connectTimer = Timer.scheduledTimer(withTimeInterval: 15, repeats: false) { [weak self] _ in
                guard let self = self, let c = self.connectCall else { return }
                self.connectCall = nil
                if let per = self.peripheral { self.central?.cancelPeripheralConnection(per) }
                c.reject("The dongle didn't answer. Make sure it's plugged in, the key is on, and no other app is connected to it.")
            }
            m.connect(per, options: nil)
        }
    }

    @objc func send(_ call: CAPPluginCall) {
        let cmd = (call.getString("cmd") ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        let timeout = call.getDouble("timeout") ?? 4.0
        DispatchQueue.main.async {
            guard let per = self.peripheral, let w = self.writeChar, per.state == .connected else {
                call.reject("Not connected.")
                return
            }
            if let old = self.sendCall { old.reject("Replaced by a newer command.") }
            self.sendCall = call
            self.buffer = ""
            self.sendTimer?.invalidate()
            self.sendTimer = Timer.scheduledTimer(withTimeInterval: timeout, repeats: false) { [weak self] _ in
                guard let self = self, let c = self.sendCall else { return }
                self.sendCall = nil
                c.resolve(["text": self.buffer, "timeout": true])
                self.buffer = ""
            }
            let data = Data((cmd + "\r").utf8)
            let type: CBCharacteristicWriteType = w.properties.contains(.write) ? .withResponse : .withoutResponse
            // Some dongles take at most 20 bytes per write
            var i = 0
            while i < data.count {
                let end = min(i + 20, data.count)
                per.writeValue(data.subdata(in: i..<end), for: w, type: type)
                i = end
            }
        }
    }

    @objc func disconnect(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.cleanup(cancel: true)
            call.resolve()
        }
    }

    private func cleanup(cancel: Bool) {
        sendTimer?.invalidate(); sendTimer = nil
        connectTimer?.invalidate(); connectTimer = nil
        if let c = sendCall { sendCall = nil; c.reject("Disconnected.") }
        if cancel, let p = peripheral { central?.cancelPeripheralConnection(p) }
        peripheral = nil
        writeChar = nil
        notifyChar = nil
        buffer = ""
    }

    // MARK: CBCentralManagerDelegate

    public func centralManagerDidUpdateState(_ central: CBCentralManager) {
        let s = stateName(central.state)
        notifyListeners("state", data: ["state": s])
        if let c = pendingScan, central.state != .unknown, central.state != .resetting {
            pendingScan = nil
            if central.state == .poweredOn && wantScan { startScan() }
            c.resolve(["state": s])
        }
    }

    public func centralManager(_ central: CBCentralManager, didDiscover peripheral: CBPeripheral,
                               advertisementData: [String: Any], rssi RSSI: NSNumber) {
        let name = (advertisementData[CBAdvertisementDataLocalNameKey] as? String) ?? peripheral.name ?? ""
        let services = (advertisementData[CBAdvertisementDataServiceUUIDsKey] as? [CBUUID]) ?? []
        let upper = name.uppercased()
        let likely = services.contains(where: { knownServices.contains($0) }) || nameHints.contains(where: { upper.contains($0) })
        if name.isEmpty && !likely { return }
        let isNew = found[peripheral.identifier] == nil
        found[peripheral.identifier] = peripheral
        if isNew {
            notifyListeners("device", data: ["id": peripheral.identifier.uuidString, "name": name.isEmpty ? "Unnamed dongle" : name,
                                             "rssi": RSSI.intValue, "likely": likely])
        }
    }

    public func centralManager(_ central: CBCentralManager, didConnect peripheral: CBPeripheral) {
        peripheral.discoverServices(nil)
    }

    public func centralManager(_ central: CBCentralManager, didFailToConnect peripheral: CBPeripheral, error: Error?) {
        connectTimer?.invalidate()
        if let c = connectCall { connectCall = nil; c.reject(error?.localizedDescription ?? "Couldn't connect to the dongle.") }
    }

    public func centralManager(_ central: CBCentralManager, didDisconnectPeripheral peripheral: CBPeripheral, error: Error?) {
        if peripheral == self.peripheral {
            if let c = connectCall { connectCall = nil; c.reject("The dongle disconnected.") }
            cleanup(cancel: false)
            notifyListeners("disconnected", data: [:])
        }
    }

    // MARK: CBPeripheralDelegate

    public func peripheral(_ peripheral: CBPeripheral, didDiscoverServices error: Error?) {
        let svcs = peripheral.services ?? []
        if svcs.isEmpty {
            failConnect("This device has no data service. It may not be an OBD dongle.")
            return
        }
        for s in svcs { peripheral.discoverCharacteristics(nil, for: s) }
    }

    public func peripheral(_ peripheral: CBPeripheral, didDiscoverCharacteristicsFor service: CBService, error: Error?) {
        guard connectCall != nil, writeChar == nil || notifyChar == nil else { return }
        let svcs = peripheral.services ?? []
        // wait until every service has its characteristics
        if svcs.contains(where: { $0.characteristics == nil }) { return }
        // prefer a known OBD service that has both a write and a notify characteristic
        let ordered = svcs.sorted { a, b in knownServices.contains(a.uuid) && !knownServices.contains(b.uuid) }
        for s in ordered {
            let chars = s.characteristics ?? []
            let w = chars.first { $0.properties.contains(.write) || $0.properties.contains(.writeWithoutResponse) }
            let n = chars.first { $0.properties.contains(.notify) || $0.properties.contains(.indicate) }
            if let w = w, let n = n {
                writeChar = w
                notifyChar = n
                peripheral.setNotifyValue(true, for: n)
                return
            }
        }
        failConnect("Couldn't find the dongle's data channel. It may not be an ELM327-type dongle.")
    }

    public func peripheral(_ peripheral: CBPeripheral, didUpdateNotificationStateFor characteristic: CBCharacteristic, error: Error?) {
        guard characteristic == notifyChar, let c = connectCall else { return }
        if let e = error { failConnect(e.localizedDescription); return }
        connectTimer?.invalidate()
        connectCall = nil
        c.resolve(["name": peripheral.name ?? "OBD dongle"])
    }

    public func peripheral(_ peripheral: CBPeripheral, didUpdateValueFor characteristic: CBCharacteristic, error: Error?) {
        guard characteristic == notifyChar, let d = characteristic.value else { return }
        buffer += String(decoding: d, as: UTF8.self)
        if buffer.contains(">"), let c = sendCall {
            sendTimer?.invalidate()
            sendCall = nil
            let text = buffer.replacingOccurrences(of: ">", with: "")
            buffer = ""
            c.resolve(["text": text])
        }
    }

    private func failConnect(_ msg: String) {
        connectTimer?.invalidate()
        if let c = connectCall { connectCall = nil; c.reject(msg) }
        if let p = peripheral { central?.cancelPeripheralConnection(p) }
        peripheral = nil
    }
}
