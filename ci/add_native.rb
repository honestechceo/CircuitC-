# Adds the app's own Swift code (print / save-as-PDF, Bluetooth OBD) to the Xcode project made by `npx cap add ios`.
# Usage: ruby ci/add_native.rb
require 'xcodeproj'
require 'fileutils'
root = File.expand_path('..', __dir__)
project = Xcodeproj::Project.open(File.join(root, 'ios/App/App.xcodeproj'))
target = project.targets.find { |t| t.name == 'App' } or abort 'App target not found'
group = project.main_group.find_subpath('App', false) || project.main_group
%w[PrintPlugin.swift ObdPlugin.swift].each do |name|
  FileUtils.cp(File.join(root, 'ci/native', name), File.join(root, 'ios/App/App', name))
  next if group.files.any? { |f| f.path == name }
  target.source_build_phase.add_file_reference(group.new_reference(name))
end
project.save
puts 'Native code added: PrintPlugin, ObdPlugin'
