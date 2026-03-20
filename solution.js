function deepClone(value, cache = new WeakMap()) {
  if (typeof value === "function") {
    return value;
  }

  if (typeof value !== "object" || value === null) {
    return value;
  }

  if (cache.has(value)) {
    return cache.get(value);
  }

  if (value instanceof Date) {
    return new Date(value.getTime());
  }

  if (value instanceof RegExp) {
    const clone = new RegExp(value.source, value.flags);
    clone.lastIndex = value.lastIndex;
    return clone;
  }

  if (value instanceof Map) {
    const clone = new Map();
    cache.set(value, clone);

    value.forEach((mapValue, mapKey) => {
      clone.set(deepClone(mapKey, cache), deepClone(mapValue, cache));
    });

    return clone;
  }

  if (value instanceof Set) {
    const clone = new Set();
    cache.set(value, clone);

    value.forEach((setValue) => {
      clone.add(deepClone(setValue, cache));
    });

    return clone;
  }

  if (ArrayBuffer.isView(value)) {
    return new value.constructor(value);
  }

  if (value instanceof ArrayBuffer) {
    return value.slice(0);
  }

  const prototype = Object.getPrototypeOf(value);
  const clone = Array.isArray(value) ? [] : Object.create(prototype);
  cache.set(value, clone);

  const descriptors = Object.getOwnPropertyDescriptors(value);

  Reflect.ownKeys(descriptors).forEach((key) => {
    const descriptor = descriptors[key];

    if ("value" in descriptor) {
      descriptor.value = deepClone(descriptor.value, cache);
    }

    Object.defineProperty(clone, key, descriptor);
  });

  return clone;
}

const source = {
  user: {
    name: "Mira",
    roles: ["admin", "editor"]
  },
  createdAt: new Date("2026-03-20T10:00:00.000Z"),
  meta: new Map([["active", true]]),
  tags: new Set(["clone", "deep"]),
  action() {
    return "ok";
  }
};

source.self = source;

const copy = deepClone(source);

copy.user.name = "Alex";
copy.user.roles.push("reader");

console.log(copy !== source);
console.log(copy.user !== source.user);
console.log(source.user.roles.includes("reader") === false);
console.log(copy.self === copy);
console.log(copy.meta.get("active") === true);
