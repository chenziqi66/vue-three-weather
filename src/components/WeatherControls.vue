<template>
  <div class="weather-controls">
    <div class="control-panel">
      <h3 class="panel-title">天气切换</h3>
      <div class="weather-buttons">
        <button
          v-for="weather in weatherOptions"
          :key="weather.value"
          class="weather-btn"
          :class="{ active: currentWeather === weather.value }"
          @click="changeWeather(weather.value)"
          :disabled="isTransitioning"
        >
          <span class="weather-icon">{{ weather.icon }}</span>
          <span class="weather-label">{{ weather.label }}</span>
        </button>
      </div>
      
      <!-- 过渡进度指示器 -->
      <div v-if="isTransitioning" class="transition-indicator">
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: `${transitionProgress * 100}%` }"
          ></div>
        </div>
        <span class="transition-text">天气切换中...</span>
      </div>
    </div>
    
    <!-- 当前天气状态显示 -->
    <div class="status-panel">
      <div class="status-item">
        <span class="status-label">当前天气:</span>
        <span class="status-value">{{ getCurrentWeatherLabel() }}</span>
      </div>
      <div class="status-item">
        <span class="status-label">环境亮度:</span>
        <span class="status-value">{{ getBrightnessLevel() }}</span>
      </div>
      <div class="status-item">
        <span class="status-label">室内灯光:</span>
        <span class="status-value" :class="{ on: isIndoorLightOn() }">
          {{ isIndoorLightOn() ? '开启' : '关闭' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useWeatherStore, type WeatherType } from '../store/weather'

const weatherStore = useWeatherStore()

// 天气选项配置
const weatherOptions = [
  { value: 'sunny' as WeatherType, label: '晴天', icon: '☀️' },
  { value: 'rainy' as WeatherType, label: '雨天', icon: '🌧️' },
  { value: 'snowy' as WeatherType, label: '雪天', icon: '❄️' },
  { value: 'dusk' as WeatherType, label: '黄昏', icon: '🌅' }
]

// 响应式状态
const currentWeather = computed(() => weatherStore.currentWeather)
const isTransitioning = computed(() => weatherStore.isTransitioning)
const transitionProgress = computed(() => weatherStore.transitionProgress)

// 切换天气
const changeWeather = (weather: WeatherType) => {
  weatherStore.changeWeather(weather)
}

// 获取当前天气标签
const getCurrentWeatherLabel = () => {
  const option = weatherOptions.find(o => o.value === currentWeather.value)
  return option ? option.label : ''
}

// 获取亮度级别描述
const getBrightnessLevel = () => {
  const intensity = weatherStore.currentConfig.ambientIntensity
  if (intensity >= 0.7) return '明亮'
  if (intensity >= 0.4) return '适中'
  if (intensity >= 0.2) return '较暗'
  return '昏暗'
}

// 检查室内灯光是否开启
const isIndoorLightOn = () => {
  return weatherStore.currentConfig.indoorLightIntensity > 0.1
}
</script>

<style scoped>
.weather-controls {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 15px;
  max-width: 280px;
}

.control-panel,
.status-panel {
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.panel-title {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 15px 0;
  text-align: center;
}

.weather-buttons {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.weather-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 8px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  min-height: 70px;
}

.weather-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.weather-btn.active {
  background: linear-gradient(135deg, #4a90d9 0%, #357abd 100%);
  border-color: #5aa0e9;
  box-shadow: 0 0 20px rgba(74, 144, 217, 0.4);
}

.weather-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.weather-icon {
  font-size: 24px;
  margin-bottom: 4px;
}

.weather-label {
  font-size: 12px;
  font-weight: 500;
}

/* 过渡指示器 */
.transition-indicator {
  margin-top: 15px;
  text-align: center;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4a90d9, #6bb3f0);
  border-radius: 3px;
  transition: width 0.1s linear;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.transition-text {
  color: #a0c0e0;
  font-size: 12px;
}

/* 状态面板 */
.status-panel {
  padding: 15px 20px;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.status-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.status-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
}

.status-value {
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.status-value.on {
  color: #ffd700;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}
</style>