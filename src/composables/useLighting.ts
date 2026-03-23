import { ref, watch } from 'vue'
import * as THREE from 'three'
import { useWeatherStore, type LightConfig } from '../store/weather'

export function useLighting(scene: any | null) {
  const weatherStore = useWeatherStore()
  
  const ambientLight = ref<THREE.AmbientLight | null>(null)
  const directionalLight = ref<THREE.DirectionalLight | null>(null)
  const indoorLight = ref<THREE.PointLight | null>(null)

  // 初始化光照
  const initLighting = () => {
    if (!scene) return

    // 环境光
    ambientLight.value = new THREE.AmbientLight(
      weatherStore.currentConfig.ambientColor,
      weatherStore.currentConfig.ambientIntensity
    )
    scene.add(ambientLight.value)

    // 方向光（模拟太阳光/月光）
    directionalLight.value = new THREE.DirectionalLight(
      weatherStore.currentConfig.directionalColor,
      weatherStore.currentConfig.directionalIntensity
    )
    directionalLight.value.position.set(...weatherStore.currentConfig.directionalPosition)
    directionalLight.value.castShadow = true
    directionalLight.value.shadow.mapSize.width = 2048
    directionalLight.value.shadow.mapSize.height = 2048
    directionalLight.value.shadow.camera.near = 0.5
    directionalLight.value.shadow.camera.far = 500
    directionalLight.value.shadow.camera.left = -50
    directionalLight.value.shadow.camera.right = 50
    directionalLight.value.shadow.camera.top = 50
    directionalLight.value.shadow.camera.bottom = -50
    scene.add(directionalLight.value)

    // 室内点光源
    indoorLight.value = new THREE.PointLight(
      weatherStore.currentConfig.indoorLightColor,
      weatherStore.currentConfig.indoorLightIntensity,
      20
    )
    indoorLight.value.position.set(0, 3.5, 0)
    indoorLight.value.castShadow = true
    indoorLight.value.shadow.mapSize.width = 1024
    indoorLight.value.shadow.mapSize.height = 1024
    scene.add(indoorLight.value)

    // 添加一个小型点光源作为装饰（蜡烛/台灯效果）
    const candleLight = new THREE.PointLight(0xffaa33, 0, 10)
    candleLight.position.set(-3, 0.5, -2)
    scene.add(candleLight)

    // 设置雾效
    scene.fog = new THREE.FogExp2(
      weatherStore.currentConfig.fogColor,
      weatherStore.currentConfig.fogDensity
    )
  }

  // 更新光照配置
  const updateLighting = (config: LightConfig) => {
    if (!scene) return

    // 更新环境光
    if (ambientLight.value) {
      ambientLight.value.color.setHex(config.ambientColor)
      ambientLight.value.intensity = config.ambientIntensity
    }

    // 更新方向光
    if (directionalLight.value) {
      directionalLight.value.color.setHex(config.directionalColor)
      directionalLight.value.intensity = config.directionalIntensity
      directionalLight.value.position.set(...config.directionalPosition)
    }

    // 更新室内光源
    if (indoorLight.value) {
      indoorLight.value.color.setHex(config.indoorLightColor)
      indoorLight.value.intensity = config.indoorLightIntensity
    }

    // 更新雾效
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.setHex(config.fogColor)
      scene.fog.density = config.fogDensity
    }

    // 更新场景背景色
    scene.background = new THREE.Color(config.fogColor)
  }

  // 灯光闪烁效果（室内灯光）
  const updateLightFlicker = (time: number) => {
    if (indoorLight.value && indoorLight.value.intensity > 0.1) {
      // 基础闪烁频率 0.5Hz，添加随机扰动
      const baseFlicker = Math.sin(time * Math.PI) * 0.05
      const randomFlicker = (Math.sin(time * 3.7) + Math.sin(time * 5.3)) * 0.02
      const flicker = 1 + baseFlicker + randomFlicker
      
      // 保持平均亮度不变
      const baseIntensity = weatherStore.currentConfig.indoorLightIntensity
      indoorLight.value.intensity = baseIntensity * flicker
    }
  }

  // 监听天气变化
  watch(() => weatherStore.transitionProgress, (progress) => {
    if (progress < 1 && weatherStore.previousWeather !== weatherStore.currentWeather) {
      const interpolatedConfig = weatherStore.getInterpolatedConfig(
        weatherStore.previousWeather,
        weatherStore.currentWeather,
        progress
      )
      updateLighting(interpolatedConfig)
    } else if (progress >= 1) {
      updateLighting(weatherStore.currentConfig)
    }
  })

  // 初始化时应用当前配置
  if (scene) {
    scene.background = new THREE.Color(weatherStore.currentConfig.fogColor)
  }

  return {
    initLighting,
    updateLighting,
    updateLightFlicker
  }
}