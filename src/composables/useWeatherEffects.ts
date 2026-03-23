import { ref, watch } from 'vue'
import * as THREE from 'three'
import { useWeatherStore, type WeatherType } from '../store/weather'

export function useWeatherEffects(scene: any | null) {
  const weatherStore = useWeatherStore()
  
  const rainParticles = ref<THREE.Points | null>(null)
  const snowParticles = ref<THREE.Points | null>(null)
  const rainCanvas = ref<HTMLCanvasElement | null>(null)
  const rainTexture = ref<THREE.CanvasTexture | null>(null)
  const raindrops = ref<Array<{x: number, y: number, speed: number, length: number}>>([])

  // 初始化雨滴Canvas纹理
  const initRainTexture = () => {
    rainCanvas.value = document.createElement('canvas')
    rainCanvas.value.width = 512
    rainCanvas.value.height = 512
    
    rainTexture.value = new THREE.CanvasTexture(rainCanvas.value)
    rainTexture.value.wrapS = THREE.RepeatWrapping
    rainTexture.value.wrapT = THREE.RepeatWrapping
    rainTexture.value.repeat.set(2, 2)
    
    // 初始化雨滴数据
    for (let i = 0; i < 50; i++) {
      raindrops.value.push({
        x: Math.random() * 512,
        y: Math.random() * 512,
        speed: 2 + Math.random() * 3,
        length: 10 + Math.random() * 20
      })
    }
  }

  // 更新雨滴纹理动画
  const updateRainTexture = () => {
    if (!rainCanvas.value) return
    
    const ctx = rainCanvas.value.getContext('2d')
    if (!ctx) return
    
    // 清空画布
    ctx.fillStyle = 'rgba(100, 150, 200, 0.1)'
    ctx.fillRect(0, 0, 512, 512)
    
    // 绘制雨滴
    ctx.strokeStyle = 'rgba(200, 220, 255, 0.6)'
    ctx.lineWidth = 1
    
    raindrops.value.forEach(drop => {
      ctx.beginPath()
      ctx.moveTo(drop.x, drop.y)
      ctx.lineTo(drop.x - drop.length * 0.3, drop.y + drop.length)
      ctx.stroke()
      
      // 更新位置
      drop.y += drop.speed
      drop.x += drop.speed * 0.3 // 倾斜效果
      
      // 重置位置
      if (drop.y > 512) {
        drop.y = -20
        drop.x = Math.random() * 512
      }
      if (drop.x > 512) {
        drop.x = -20
      }
    })
    
    if (rainTexture.value) {
      rainTexture.value.needsUpdate = true
    }
  }

  // 初始化雨粒子系统
  const initRainParticles = () => {
    if (!scene) return
    
    const particleCount = 2000
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = new Float32Array(particleCount * 3)
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30
      positions[i * 3 + 1] = Math.random() * 30
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30 - 15
      
      velocities[i * 3] = (Math.random() - 0.5) * 0.1
      velocities[i * 3 + 1] = -0.3 - Math.random() * 0.2
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.1
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3))
    
    const material = new THREE.PointsMaterial({
      color: 0xa0c0e0,
      size: 0.1,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    })
    
    rainParticles.value = new THREE.Points(geometry, material)
    rainParticles.value.visible = false
    scene.add(rainParticles.value)
  }

  // 初始化雪粒子系统
  const initSnowParticles = () => {
    if (!scene) return
    
    const particleCount = 1000
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const velocities = new Float32Array(particleCount * 3)
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30
      positions[i * 3 + 1] = Math.random() * 30
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30 - 15
      
      velocities[i * 3] = (Math.random() - 0.5) * 0.02
      velocities[i * 3 + 1] = -0.02 - Math.random() * 0.02
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3))
    
    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.15,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    })
    
    snowParticles.value = new THREE.Points(geometry, material)
    snowParticles.value.visible = false
    scene.add(snowParticles.value)
  }

  // 更新雨粒子
  const updateRainParticles = (time: number) => {
    if (!rainParticles.value || !rainParticles.value.visible) return
    
    const positions = rainParticles.value.geometry.attributes.position.array as Float32Array
    const velocities = rainParticles.value.geometry.attributes.velocity.array as Float32Array
    
    for (let i = 0; i < positions.length / 3; i++) {
      // 应用速度
      positions[i * 3] += velocities[i * 3] + Math.sin(time + i) * 0.01
      positions[i * 3 + 1] += velocities[i * 3 + 1]
      positions[i * 3 + 2] += velocities[i * 3 + 2]
      
      // 重置到顶部
      if (positions[i * 3 + 1] < -5) {
        positions[i * 3 + 1] = 25
        positions[i * 3] = (Math.random() - 0.5) * 30
        positions[i * 3 + 2] = (Math.random() - 0.5) * 30 - 15
      }
    }
    
    rainParticles.value.geometry.attributes.position.needsUpdate = true
  }

  // 更新雪粒子
  const updateSnowParticles = (time: number) => {
    if (!snowParticles.value || !snowParticles.value.visible) return
    
    const positions = snowParticles.value.geometry.attributes.position.array as Float32Array
    const velocities = snowParticles.value.geometry.attributes.velocity.array as Float32Array
    
    for (let i = 0; i < positions.length / 3; i++) {
      // 应用速度（雪花飘落更慢，有飘动效果）
      positions[i * 3] += velocities[i * 3] + Math.sin(time * 0.5 + i * 0.1) * 0.02
      positions[i * 3 + 1] += velocities[i * 3 + 1]
      positions[i * 3 + 2] += velocities[i * 3 + 2] + Math.cos(time * 0.3 + i * 0.15) * 0.01
      
      // 重置到顶部
      if (positions[i * 3 + 1] < -5) {
        positions[i * 3 + 1] = 25
        positions[i * 3] = (Math.random() - 0.5) * 30
        positions[i * 3 + 2] = (Math.random() - 0.5) * 30 - 15
      }
    }
    
    snowParticles.value.geometry.attributes.position.needsUpdate = true
  }

  // 根据天气类型更新效果可见性
  const updateWeatherEffectsVisibility = (weather: WeatherType) => {
    if (rainParticles.value) {
      rainParticles.value.visible = weather === 'rainy'
    }
    if (snowParticles.value) {
      snowParticles.value.visible = weather === 'snowy'
    }
  }

  // 监听天气变化，更新粒子效果可见性
  watch(() => weatherStore.currentWeather, (newWeather) => {
    updateWeatherEffectsVisibility(newWeather)
  })

  // 初始化所有天气效果
  const initWeatherEffects = () => {
    initRainTexture()
    initRainParticles()
    initSnowParticles()
    updateWeatherEffectsVisibility(weatherStore.currentWeather)
  }

  // 更新所有天气效果
  const updateWeatherEffects = (time: number, weather: WeatherType) => {
    if (weather === 'rainy') {
      updateRainTexture()
      updateRainParticles(time)
    } else if (weather === 'snowy') {
      updateSnowParticles(time)
    }
  }

  return {
    initWeatherEffects,
    updateWeatherEffects,
    updateWeatherEffectsVisibility,
    rainTexture
  }
}