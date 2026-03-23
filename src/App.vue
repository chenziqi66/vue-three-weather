<script setup lang="ts">
import WeatherScene from './components/WeatherScene.vue'
import WeatherControls from './components/WeatherControls.vue'
</script>

<template>
  <div class="app-container">
    <WeatherScene />
    <WeatherControls />
    
    <!-- 标题 -->
    <div class="app-title">
      <h1>高保真天气切换系统</h1>
      <p>Vue 3 + Three.js + Pinia</p>
    </div>
  </div>
</template>

<style scoped>
.app-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
  background: #000;
}

.app-title {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 100;
  color: #fff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
}

.app-title h1 {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
  letter-spacing: 1px;
}

.app-title p {
  margin: 5px 0 0 0;
  font-size: 14px;
  opacity: 0.8;
}
</style>
