import { test } from 'node:test'
import assert from 'node:assert/strict'
import plugin from '../lib/index.js'

function createHostContext() {
  const registered = new Map()
  const ctx = {
    on() {},
    tools: {
      register(definition) {
        registered.set(definition.name, definition)
        return () => registered.delete(definition.name)
      },
    },
  }
  return { ctx, registered }
}

test('registers model tools with object JSON-Schema parameters in the host realm', () => {
  const { ctx, registered } = createHostContext()

  plugin.apply(ctx)

  assert.deepEqual([...registered.keys()].sort(), ['redact_secret_status', 'redact_text'])

  for (const definition of registered.values()) {
    assert.equal(
      definition.parameters?.type,
      'object',
      `${definition.name} must expose an object parameters root`,
    )
    assert.equal(
      typeof definition.parameters.properties,
      'object',
      `${definition.name} must expose parameter properties`,
    )
  }

  const redactText = registered.get('redact_text')
  assert.ok(Object.hasOwn(redactText.parameters.properties, 'value'))
  assert.equal(redactText.parameters.additionalProperties, true)
})
