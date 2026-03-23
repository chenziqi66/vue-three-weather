import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 天气类型枚举
export type WeatherType = 'sunny' | 'rainy' | 'snowy' | 'dusk'

// 光照配置接口
export interface LightConfig {
  ambientIntensity: number
  ambientColor: number
  directionalIntensity: number
  directionalColor: number
  directionalPosition: [number, number, number]
  indoorLightIntensity: number
  indoorLightColor: number
  fogColor: number
  fogDensity: number
}

// 天气配置
export const weatherConfigs: Record<WeatherType, LightConfig> = {
  sunny: {
    ambientIntensity: 0.8,
    ambientColor: 0xffffff,
    directionalIntensity: 1.2,
    directionalColor: 0xffffff,
    directionalPosition: [50, 80, 50],
    indoorLightIntensity: 0,
    indoorLightColor: 0xffd700,
    fogColor: 0x87ceeb,
    fogDensity: 0.002
  },
  rainy: {
    ambientIntensity: 0.3,
    ambientColor: 0x607080,
    directionalIntensity: 0.4,
    directionalColor: 0x708090,
    directionalPosition: [20, 30, 20],
    indoorLightIntensity: 0.8,
    indoorLightColor: 0xffa500,
    fogColor: 0x505060,
    fogDensity: 0.015
  },
  snowy: {
    ambientIntensity: 0.5,
    ambientColor: 0xe8f0ff,
    directionalIntensity: 0.6,
    directionalColor: 0xe0e8ff,
    directionalPosition: [30, 60, 30],
    indoorLightIntensity: 0.6,
    indoorLightColor: 0xffd700,
    fogColor: 0xd0d8e8,
    fogDensity: 0.02
  },
  dusk: {
    ambientIntensity: 0.4,
    ambientColor: 0xffa060,
    directionalIntensity: 0.8,
    directionalColor: 0xff8040,
    directionalPosition: [80, 20, 50],
    indoorLightIntensity: 0.5,
    indoorLightColor: 0xff6030,
    fogColor: 0xff7040,
    fogDensity: 0.008
  }
}

export const useWeatherStore = defineStore('weather', () => {
  // 当前天气状态
  const currentWeather = ref<WeatherType>('sunny')
  // 上一个天气状态
  const previousWeather = ref<WeatherType>('sunny')
  // 过渡进度 (0-1)
  const transitionProgress = ref(1)
  // 是否正在过渡
  const isTransitioning = ref(false)

  // 当前天气配置
  const currentConfig = computed(() => weatherConfigs[currentWeather.value])

  // 切换天气
  const changeWeather = (weather: WeatherType) => {
    if (weather === currentWeather.value || isTransitioning.value) return
    
    // 保存之前的天气状态
    previousWeather.value = currentWeather.value
    isTransitioning.value = true
    transitionProgress.value = 0
    
    // 立即更新当前天气状态（用于UI显示）
    currentWeather.value = weather
    
    // 模拟过渡动画
    const startTime = Date.now()
    const duration = 2000 // 2秒过渡
    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      // 缓动函数
      transitionProgress.value = 1 - Math.pow(1 - progress, 3)
      
      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        isTransitioning.value = false
      }
    }
    requestAnimationFrame(animate)
  }

  // 获取插值后的配置
  const getInterpolatedConfig = (from: WeatherType, to: WeatherType, progress: number): LightConfig => {
    const fromConfig = weatherConfigs[from]
    const toConfig = weatherConfigs[to]
    
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t
    
    return {
      ambientIntensity: lerp(fromConfig.ambientIntensity, toConfig.ambientIntensity, progress),
      ambientColor: lerpColor(fromConfig.ambientColor, toConfig.ambientColor, progress),
      directionalIntensity: lerp(fromConfig.directionalIntensity, toConfig.directionalIntensity, progress),
      directionalColor: lerpColor(fromConfig.directionalColor, toConfig.directionalColor, progress),
      directionalPosition: [
        lerp(fromConfig.directionalPosition[0], toConfig.directionalPosition[0], progress),
        lerp(fromConfig.directionalPosition[1], toConfig.directionalPosition[1], progress),
        lerp(fromConfig.directionalPosition[2], toConfig.directionalPosition[2], progress)
      ],
      indoorLightIntensity: lerp(fromConfig.indoorLightIntensity, toConfig.indoorLightIntensity, progress),
      indoorLightColor: lerpColor(fromConfig.indoorLightColor, toConfig.indoorLightColor, progress),
      fogColor: lerpColor(fromConfig.fogColor, toConfig.fogColor, progress),
      fogDensity: lerp(fromConfig.fogDensity, toConfig.fogDensity, progress)
    }
  }

  // 颜色插值函数
  const lerpColor = (color1: number, color2: number, t: number): number => {
    const r1 = (color1 >> 16) & 255
    const g1 = (color1 >> 8) & 255
    const b1 = color1 & 255
    const r2 = (color2 >> 16) & 255
    const g2 = (color2 >> 8) & 255
    const b2 = color2 & 255
    
    const r = Math.round(r1 + (r2 - r1) * t)
    const g = Math.round(g1 + (g2 - g1) * t)
    const b = Math.round(b1 + (b2 - b1) * t)
    
    return (r << 16) | (g << 8) | b
  }

  return {
    currentWeather,
    previousWeather,
    transitionProgress,
    isTransitioning,
    currentConfig,
    changeWeather,
    getInterpolatedConfig
  }
})