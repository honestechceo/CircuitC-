# Adds the app's own Swift code (print / save-as-PDF, Bluetooth OBD) and the Home Screen widget
# extension to the Xcode project made by `npx cap add ios`.
# Usage: ruby ci/add_native.rb BUNDLE_ID
require 'xcodeproj'
require 'fileutils'
root = File.expand_path('..', __dir__)
bundle = ARGV[0] || ENV['BUNDLE_ID'] || 'com.honestech.basicdiag'
project = Xcodeproj::Project.open(File.join(root, 'ios/App/App.xcodeproj'))
target = project.targets.find { |t| t.name == 'App' } or abort 'App target not found'
group = project.main_group.find_subpath('App', false) || project.main_group
%w[PrintPlugin.swift ObdPlugin.swift].each do |name|
  FileUtils.cp(File.join(root, 'ci/native', name), File.join(root, 'ios/App/App', name))
  next if group.files.any? { |f| f.path == name }
  target.source_build_phase.add_file_reference(group.new_reference(name))
end

# ---- widget extension
WNAME = 'BasicDiagWidget'
unless project.targets.any? { |t| t.name == WNAME }
  wdir = File.join(root, 'ios/App', WNAME)
  FileUtils.mkdir_p(wdir)
  %w[BasicDiagWidget.swift Info.plist].each { |f| FileUtils.cp(File.join(root, 'ci/native/widget', f), File.join(wdir, f)) }
  wt = project.new_target(:app_extension, WNAME, :ios, '17.0')
  wgroup = project.main_group.new_group(WNAME, WNAME)
  wt.source_build_phase.add_file_reference(wgroup.new_reference('BasicDiagWidget.swift'))
  wgroup.new_reference('Info.plist')
  %w[WidgetKit SwiftUI].each do |fw|
    ref = project.frameworks_group.new_file("System/Library/Frameworks/#{fw}.framework", :sdk_root)
    wt.frameworks_build_phase.add_file_reference(ref)
  end
  wt.build_configurations.each do |c|
    s = c.build_settings
    s['PRODUCT_BUNDLE_IDENTIFIER'] = "#{bundle}.widget"
    s['PRODUCT_NAME'] = '$(TARGET_NAME)'
    s['INFOPLIST_FILE'] = "#{WNAME}/Info.plist"
    s['GENERATE_INFOPLIST_FILE'] = 'NO'
    s['SWIFT_VERSION'] = '5.0'
    s['TARGETED_DEVICE_FAMILY'] = '1,2'
    s['IPHONEOS_DEPLOYMENT_TARGET'] = '17.0'
    s['SKIP_INSTALL'] = 'YES'
    s['APPLICATION_EXTENSION_API_ONLY'] = 'YES'
    s['LD_RUNPATH_SEARCH_PATHS'] = ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks']
    s['ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME'] = ''
    s['ASSETCATALOG_COMPILER_WIDGET_BACKGROUND_COLOR_NAME'] = ''
    s['CODE_SIGN_STYLE'] = 'Automatic'
  end
  # build it with the app and put it inside the app
  target.add_dependency(wt)
  embed = target.new_copy_files_build_phase('Embed Foundation Extensions')
  embed.symbol_dst_subfolder_spec = :plug_ins
  bf = embed.add_file_reference(wt.product_reference, true)
  bf.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
end
project.save
puts 'Native code added: PrintPlugin, ObdPlugin, BasicDiagWidget'
