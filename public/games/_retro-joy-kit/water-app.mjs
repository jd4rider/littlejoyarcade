import {mount as mountBase} from './app.mjs?v=1.2.0';
import {drawWaterDepth} from './water-depth.mjs?v=1.2.0';
export const mount=id=>mountBase(id,drawWaterDepth);
