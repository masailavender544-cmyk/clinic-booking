// Test-only stand-in for @nestjs/mapped-types, which Jest cannot load.
export function PartialType(_classRef: unknown): new () => object {
  return class {};
}
export function PickType(_classRef: unknown, _keys: readonly string[]): new () => object {
  return class {};
}
export function OmitType(_classRef: unknown, _keys: readonly string[]): new () => object {
  return class {};
}
export function IntersectionType(..._classRefs: unknown[]): new () => object {
  return class {};
}
