import WidgetKit
import SwiftUI

// Home Screen and Lock Screen widgets for Basic Diag. Every button opens the app at that screen
// through a basicdiag:// link. A shop tip changes each day.

private let bg = Color(red: 0.043, green: 0.082, blue: 0.118)       // #0b151e
private let panel = Color(red: 0.075, green: 0.125, blue: 0.165)
private let acc = Color(red: 0.514, green: 0.918, blue: 0.824)      // #83ead2
private let mute = Color(white: 0.68)

private let tips: [String] = [
    "Test with the circuit ON and working. A wire can pass an ohm test and still fail under load.",
    "Voltage drop limits: about 0.1 V per connection, 0.2 V on a ground side, 0.5 V on a power side.",
    "Parasitic draw: let the modules fall asleep before you read it. Most cars settle under 50 mA.",
    "Fuel trims: within ±10% is normal. Both banks lean at idle that clean up at 2,500 rpm points to a vacuum leak.",
    "CAN check: about 60 Ω between OBD pins 6 and 14 with the battery disconnected. 120 Ω means one end is open.",
    "Fuse blows only sometimes? Look for a wire rubbing through where the harness moves: doors, hinges, the engine.",
    "Charging: about 13.5–14.8 V running. Over 0.5 V AC ripple points to a bad diode or stator.",
    "Never probe airbag (yellow) circuits or orange high-voltage cables.",
    "A test light loads the circuit like a real part. A meter alone can show 12 V on a wire that can't carry current.",
    "Cranking: battery should stay above about 9.6 V. Starter cable drop under 0.5 V, ground under 0.3 V.",
    "Sensor 5 V reference should read about 4.5–5.1 V. Sensor grounds should drop under 0.05 V.",
    "Write down the codes and freeze frame before you clear anything."
]

struct TipEntry: TimelineEntry {
    let date: Date
    let tip: String
}

struct TipProvider: TimelineProvider {
    private func tip(for date: Date) -> String {
        let day = Calendar.current.ordinality(of: .day, in: .era, for: date) ?? 0
        return tips[day % tips.count]
    }
    func placeholder(in context: Context) -> TipEntry { TipEntry(date: Date(), tip: tips[0]) }
    func getSnapshot(in context: Context, completion: @escaping (TipEntry) -> Void) {
        completion(TipEntry(date: Date(), tip: tip(for: Date())))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<TipEntry>) -> Void) {
        let now = Date()
        let start = Calendar.current.startOfDay(for: now)
        let entries = (0..<7).map { i -> TipEntry in
            let d = i == 0 ? now : Calendar.current.date(byAdding: .day, value: i, to: start)!
            return TipEntry(date: d, tip: tip(for: d))
        }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

struct Action: Identifiable {
    let id: String
    let title: String
    let icon: String
    var url: URL { URL(string: "basicdiag://\(id)")! }
}

private let actions = [
    Action(id: "diagnose", title: "Diagnose", icon: "stethoscope"),
    Action(id: "tests", title: "Tests", icon: "bolt.fill"),
    Action(id: "obd", title: "Live data", icon: "waveform.path.ecg"),
    Action(id: "report", title: "Report", icon: "doc.text.fill"),
    Action(id: "symptoms", title: "Symptoms", icon: "exclamationmark.triangle.fill"),
    Action(id: "specs", title: "Specs", icon: "list.bullet.rectangle")
]

struct ActionButton: View {
    let a: Action
    var body: some View {
        Link(destination: a.url) {
            VStack(spacing: 4) {
                Image(systemName: a.icon).font(.system(size: 18, weight: .semibold)).foregroundColor(acc)
                Text(a.title).font(.system(size: 12, weight: .semibold)).foregroundColor(.white).lineLimit(1).minimumScaleFactor(0.8)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(RoundedRectangle(cornerRadius: 12).fill(panel))
        }
    }
}

struct Header: View {
    var body: some View {
        HStack(spacing: 6) {
            Image(systemName: "waveform.path.ecg").foregroundColor(acc).font(.system(size: 13, weight: .bold))
            Text("Basic Diag").font(.system(size: 14, weight: .bold)).foregroundColor(.white)
            Spacer(minLength: 0)
        }
    }
}

struct BasicDiagWidgetView: View {
    @Environment(\.widgetFamily) var family
    let entry: TipEntry

    var body: some View {
        switch family {
        case .accessoryCircular:
            ZStack {
                AccessoryWidgetBackground()
                Image(systemName: "stethoscope").font(.system(size: 22, weight: .semibold))
            }
            .widgetURL(actions[0].url)
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 2) {
                Text("Basic Diag").font(.headline)
                Text("Start diagnosis").font(.caption)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .widgetURL(actions[0].url)
        case .systemSmall:
            VStack(alignment: .leading, spacing: 6) {
                Header()
                Spacer(minLength: 0)
                Text("Find the fault.").font(.system(size: 17, weight: .bold)).foregroundColor(.white)
                HStack(spacing: 4) {
                    Text("Start diagnosis").font(.system(size: 13, weight: .semibold))
                    Image(systemName: "arrow.right").font(.system(size: 12, weight: .bold))
                }
                .foregroundColor(Color(red: 0.04, green: 0.1, blue: 0.1))
                .padding(.horizontal, 10).padding(.vertical, 7)
                .background(Capsule().fill(acc))
            }
            .widgetURL(actions[0].url)
        case .systemMedium:
            VStack(spacing: 8) {
                Header()
                HStack(spacing: 8) { ForEach(actions.prefix(4)) { ActionButton(a: $0) } }
            }
        default:
            VStack(alignment: .leading, spacing: 8) {
                Header()
                LazyVGrid(columns: [GridItem(.flexible(), spacing: 8), GridItem(.flexible(), spacing: 8), GridItem(.flexible(), spacing: 8)], spacing: 8) {
                    ForEach(actions) { ActionButton(a: $0).frame(height: 62) }
                }
                Text("SHOP TIP").font(.system(size: 10, weight: .bold)).foregroundColor(acc).padding(.top, 4)
                Text(entry.tip).font(.system(size: 14)).foregroundColor(.white).fixedSize(horizontal: false, vertical: true)
                Spacer(minLength: 0)
            }
        }
    }
}

struct BasicDiagWidget: Widget {
    let kind = "BasicDiagWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: TipProvider()) { entry in
            BasicDiagWidgetView(entry: entry).containerBackground(bg, for: .widget)
        }
        .configurationDisplayName("Basic Diag")
        .description("Jump straight to a diagnosis, a test, live data or a customer report. The large size adds a shop tip each day.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular])
    }
}

@main
struct BasicDiagWidgets: WidgetBundle {
    var body: some Widget { BasicDiagWidget() }
}
