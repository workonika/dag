declare module "@babel/traverse" {
  import { Node } from "@babel/types";

  export interface NodePath<T = Node> {
    node: T;
  }

  export interface TraverseOptions {
    [key: string]: any;
  }

  export default function traverse(
    ast: Node,
    options: TraverseOptions
  ): void;
}