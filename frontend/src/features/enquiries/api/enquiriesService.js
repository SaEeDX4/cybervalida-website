import { resolveService, SERVICE } from '../../../services/serviceRegistry.js';
import * as enquiriesApi from './enquiriesApi.js';

/** Resolves the Enquiries service actually in use. See jobsService.js. */
export function getEnquiriesService() {
  return resolveService(SERVICE.ENQUIRIES, enquiriesApi);
}
