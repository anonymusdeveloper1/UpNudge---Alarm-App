Pod::Spec.new do |s|
  s.name           = 'ExpoTimer'
  s.version        = '1.0.0'
  s.summary        = 'Native timer module for UpNudge'
  s.description    = 'Provides countdown timer with notifications and Live Activities'
  s.author         = ''
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = {
    :ios => '16.0'
  }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
