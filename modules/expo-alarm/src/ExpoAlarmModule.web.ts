import { registerWebModule, NativeModule } from 'expo';

type ExpoAlarmModuleEvents = {
}

class ExpoAlarmModule extends NativeModule<ExpoAlarmModuleEvents> {
  PI = Math.PI;
  hello() {
    return 'Hello world! 👋';
  }
};

export default registerWebModule(ExpoAlarmModule, 'ExpoAlarmModule');
