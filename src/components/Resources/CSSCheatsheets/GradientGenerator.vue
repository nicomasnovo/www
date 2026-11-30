<template>
  <div class="p-6 bg-gray-100 rounded-lg shadow-md">
    <h1 class="text-xl font-bold mb-4">Gradient Generator</h1>

    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <!-- Gradient Controls -->
      <div>
        <!-- Gradient Type -->
        <label
          :for="`${uid}-type`"
          class="block mb-2 text-sm font-medium text-gray-700"
          >Gradient Type</label
        >
        <select
          :id="`${uid}-type`"
          v-model="gradientType"
          class="w-full h-10 border border-gray-300 rounded-md px-2"
        >
          <option value="linear">Linear</option>
          <option value="radial">Radial</option>
        </select>

        <!-- First Color -->
        <label
          :for="`${uid}-color1`"
          class="block mt-4 mb-2 text-sm font-medium text-gray-700"
          >Color 1</label
        >
        <input
          :id="`${uid}-color1`"
          type="color"
          v-model="color1"
          class="w-full h-10 border border-gray-300 rounded-md"
        />

        <!-- Second Color -->
        <label
          :for="`${uid}-color2`"
          class="block mt-4 mb-2 text-sm font-medium text-gray-700"
          >Color 2</label
        >
        <input
          :id="`${uid}-color2`"
          type="color"
          v-model="color2"
          class="w-full h-10 border border-gray-300 rounded-md"
        />

        <!-- Direction (for linear gradients only) -->
        <label
          v-if="gradientType === 'linear'"
          :for="`${uid}-direction`"
          class="block mt-4 mb-2 text-sm font-medium text-gray-700"
          >Direction</label
        >
        <select
          v-if="gradientType === 'linear'"
          :id="`${uid}-direction`"
          v-model="direction"
          class="w-full h-10 border border-gray-300 rounded-md px-2"
        >
          <option value="to-r">To Right</option>
          <option value="to-l">To Left</option>
          <option value="to-t">To Top</option>
          <option value="to-b">To Bottom</option>
          <option value="to-tr">To Top Right</option>
          <option value="to-tl">To Top Left</option>
          <option value="to-br">To Bottom Right</option>
          <option value="to-bl">To Bottom Left</option>
        </select>
      </div>

      <!-- Live Preview -->
      <div>
        <span
          :id="`${uid}-preview`"
          class="block mb-2 text-sm font-medium text-gray-700"
        >
          Gradient Preview
        </span>
        <div
          role="img"
          :aria-labelledby="`${uid}-preview`"
          class="w-32 h-32 mx-auto border border-gray-300 rounded-lg"
          :style="{ background: gradientStyle }"
        ></div>
      </div>

      <!-- CSS Code Output -->
      <div>
        <span
          :id="`${uid}-css`"
          class="block mb-2 text-sm font-medium text-gray-700"
          >CSS Code</span
        >
        <div
          role="group"
          :aria-labelledby="`${uid}-css`"
          class="mt-4 p-4 bg-white border border-gray-300 rounded-lg"
        >
          <code class="block bg-gray-100 p-2 rounded-md text-sm">
            background: {{ gradientStyle }};
          </code>
        </div>

        <!-- Tailwind Class -->
        <span
          :id="`${uid}-tailwind`"
          class="block mt-4 mb-2 text-sm font-medium text-gray-700"
        >
          Tailwind Class
        </span>
        <div
          role="group"
          :aria-labelledby="`${uid}-tailwind`"
          class="mt-4 p-4 bg-white border border-gray-300 rounded-lg"
        >
          <code class="block bg-gray-100 p-2 rounded-md text-sm">
            {{ tailwindClass }}
          </code>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, useId } from 'vue'

// Prefix for the label/control ids, unique per instance.
const uid = useId()

const gradientType = ref('linear')
const color1 = ref('#352d8b')
const color2 = ref('#111827')
const direction = ref('to-r')

const directionMap = {
  'to-r': 'to right',
  'to-l': 'to left',
  'to-t': 'to top',
  'to-b': 'to bottom',
  'to-tr': 'to top right',
  'to-tl': 'to top left',
  'to-br': 'to bottom right',
  'to-bl': 'to bottom left'
}

const gradientStyle = computed(() =>
  gradientType.value === 'radial'
    ? `radial-gradient(circle, ${color1.value}, ${color2.value})`
    : `linear-gradient(${directionMap[direction.value]}, ${color1.value}, ${color2.value})`
)

// Built by concatenation on purpose: a full class name spelled out as a literal
// here would be picked up by Tailwind's source scanner, which would then emit
// CSS for a class containing `${...}`.
const utility = (...parts) => parts.join('-')

const tailwindClass = computed(() => {
  const colors = [
    utility('from', `[${color1.value}]`),
    utility('to', `[${color2.value}]`)
  ]

  const background =
    gradientType.value === 'radial'
      ? utility('bg', 'radial')
      : utility('bg', 'linear', direction.value)

  return [background, ...colors].join(' ')
})
</script>

<style>
input[type='color'] {
  cursor: pointer;
}
</style>
