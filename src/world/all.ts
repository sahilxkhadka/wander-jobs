import { MOVE } from "./move"
import { SCENES as REST } from "./scenes"
// In the order you meet them. The next move comes just before the last stop.
export const SCENES = [...REST.slice(0, -1), MOVE, REST[REST.length - 1]]
