<template>
  <div class="weather-scene">
    <canvas ref="canvasRef" class="scene-canvas"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useThreeScene } from '../composables/useThreeScene'
import { useLighting } from '../composables/useLighting'
import { useWeatherEffects } from '../composables/useWeatherEffects'
import { useWeatherStore } from '../store/weather'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const weatherStore = useWeatherStore()

let threeScene: ReturnType<typeof useThreeScene> | null = null
let lighting: ReturnType<typeof useLighting> | null = null
let weatherEffects: ReturnType<typeof useWeatherEffects> | null = null

onMounted(() => {
  if (!canvasRef.value) return

  // 初始化Three.js场景
  threeScene = useThreeScene(canvasRef.value)
  threeScene.initScene()

  // 初始化光照系统
  if (threeScene.scene.value) {
    lighting = useLighting(threeScene.scene.value)
    lighting.initLighting()

    // 初始化天气效果
    weatherEffects = useWeatherEffects(threeScene.scene.value)
    weatherEffects.initWeatherEffects()
  }

  // 重写动画更新函数
  if (threeScene) {
    const originalUpdate = threeScene.updateAnimations
    threeScene.updateAnimations = (delta: number) => {
      originalUpdate(delta)
      
      const time = performance.now() * 0.001
      
      // 更新灯光闪烁
      if (lighting) {
        lighting.updateLightFlicker(time)
      }
      
      // 更新天气效果
      if (weatherEffects) {
        weatherEffects.updateWeatherEffects(time, weatherStore.currentWeather)
      }
    }

    // 开始渲染循环
    threeScene.renderLoop()
  }
})

onUnmounted(() => {
  if (threeScene) {
    threeScene.dispose()
  }
})
</script>

<style scoped>
.weather-scene {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.scene-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>