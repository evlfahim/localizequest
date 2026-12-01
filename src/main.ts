import { CORE_VERSION } from '../packages/core/src/index';
const app = document.getElementById('app');
if (app) app.textContent = `LocalizeQuest core v${CORE_VERSION}`;
