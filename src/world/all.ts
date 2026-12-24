import { AGREE } from "./agree"
import { MOVE } from "./move"
import { SCENES as REST } from "./scenes"
import type { Scene } from "./stage"
import { DUTY } from "./tasks"
// In the order you meet them. scenes.ts has most of them, and the ones with a file of their own go in between.
const after = (id: string, ...more: Scene[]) => list.splice(list.findIndex((s) => s.id === id) + 1, 0, ...more)
const list = [...REST]
after("ask", AGREE)
after("laptop", DUTY)
after("world", MOVE)
export const SCENES = list
