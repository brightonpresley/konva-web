import { DefaultWhatsAppGatewayTransport, HidieService } from './hidie/hidie.service.ts';
import { HidieController } from './hidie/hidie.controller.ts';
import { PlugService } from './plug/plug.service.ts';
import { PlugController } from './plug/plug.controller.ts';

export interface HidieAppModuleContainer {
  hidieService: HidieService;
  hidieController: HidieController;
  whatsappTransport: DefaultWhatsAppGatewayTransport;
  plugService: PlugService;
  plugController: PlugController;
}

export function createHidieAppModule(): HidieAppModuleContainer {
  const whatsappTransport = new DefaultWhatsAppGatewayTransport();
  const hidieService = new HidieService(whatsappTransport);
  const hidieController = new HidieController(hidieService);
  const plugService = new PlugService();
  const plugController = new PlugController(plugService);
  return {
    hidieService,
    hidieController,
    whatsappTransport,
    plugService,
    plugController,
  };
}
