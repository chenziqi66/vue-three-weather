import { ref } from 'vue'
import * as THREE from 'three'

export function useThreeScene(canvasRef: HTMLCanvasElement | null) {
  const scene = ref<THREE.Scene | null>(null)
  const camera = ref<THREE.PerspectiveCamera | null>(null)
  const renderer = ref<THREE.WebGLRenderer | null>(null)
  const animationId = ref<number>(0)
  const clock = ref<THREE.Clock>(new THREE.Clock())

  // 初始化场景
  const initScene = () => {
    if (!canvasRef) return

    // 创建场景
    scene.value = new THREE.Scene()
    
    // 创建相机
    camera.value = new THREE.PerspectiveCamera(
      60,
      canvasRef.clientWidth / canvasRef.clientHeight,
      0.1,
      1000
    )
    camera.value.position.set(0, 2, 8)
    camera.value.lookAt(0, 0, 0)

    // 创建渲染器
    renderer.value = new THREE.WebGLRenderer({
      canvas: canvasRef,
      antialias: true,
      alpha: true
    })
    renderer.value.setSize(canvasRef.clientWidth, canvasRef.clientHeight)
    renderer.value.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.value.shadowMap.enabled = true
    renderer.value.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.value.toneMapping = THREE.ACESFilmicToneMapping
    renderer.value.toneMappingExposure = 1

    // 基础场景搭建 - 室内环境
    buildIndoorEnvironment()
    
    // 添加窗口大小监听
    window.addEventListener('resize', handleResize)
  }

  // 构建室内环境
  const buildIndoorEnvironment = () => {
    if (!scene.value) return

    // 地面
    const floorGeometry = new THREE.PlaneGeometry(20, 20)
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: 0x3a3a3a,
      roughness: 0.8,
      metalness: 0.2
    })
    const floor = new THREE.Mesh(floorGeometry, floorMaterial)
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -1
    floor.receiveShadow = true
    scene.value.add(floor)

    // 后墙
    const backWallGeometry = new THREE.PlaneGeometry(20, 10)
    const backWallMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b7355,
      roughness: 0.9
    })
    const backWall = new THREE.Mesh(backWallGeometry, backWallMaterial)
    backWall.position.set(0, 3, -10)
    backWall.receiveShadow = true
    scene.value.add(backWall)

    // 左侧墙
    const leftWallGeometry = new THREE.PlaneGeometry(10, 10)
    const leftWallMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b7355,
      roughness: 0.9
    })
    const leftWall = new THREE.Mesh(leftWallGeometry, leftWallMaterial)
    leftWall.position.set(-10, 3, -5)
    leftWall.rotation.y = Math.PI / 2
    leftWall.receiveShadow = true
    scene.value.add(leftWall)

    // 右侧墙
    const rightWallGeometry = new THREE.PlaneGeometry(10, 10)
    const rightWallMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b7355,
      roughness: 0.9
    })
    const rightWall = new THREE.Mesh(rightWallGeometry, rightWallMaterial)
    rightWall.position.set(10, 3, -5)
    rightWall.rotation.y = -Math.PI / 2
    rightWall.receiveShadow = true
    scene.value.add(rightWall)

    // 窗户框架
    const windowFrameGeometry = new THREE.BoxGeometry(4, 3, 0.2)
    const windowFrameMaterial = new THREE.MeshStandardMaterial({
      color: 0x5c4033,
      roughness: 0.7
    })
    const windowFrame = new THREE.Mesh(windowFrameGeometry, windowFrameMaterial)
    windowFrame.position.set(0, 2, -9.9)
    windowFrame.castShadow = true
    scene.value.add(windowFrame)

    // 窗户玻璃
    const windowGlassGeometry = new THREE.PlaneGeometry(3.6, 2.6)
    const windowGlassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x87ceeb,
      transparent: true,
      opacity: 0.3,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.9,
      thickness: 0.5
    })
    const windowGlass = new THREE.Mesh(windowGlassGeometry, windowGlassMaterial)
    windowGlass.position.set(0, 2, -9.8)
    scene.value.add(windowGlass)

    // 天花板
    const ceilingGeometry = new THREE.PlaneGeometry(20, 20)
    const ceilingMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a2a2a,
      roughness: 0.9
    })
    const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial)
    ceiling.rotation.x = Math.PI / 2
    ceiling.position.y = 5
    ceiling.receiveShadow = true
    scene.value.add(ceiling)
  }

  // 窗口大小调整
  const handleResize = () => {
    if (!canvasRef || !camera.value || !renderer.value) return
    
    const width = canvasRef.clientWidth
    const height = canvasRef.clientHeight
    
    camera.value.aspect = width / height
    camera.value.updateProjectionMatrix()
    renderer.value.setSize(width, height)
  }

  // 渲染循环
  const renderLoop = () => {
    animationId.value = requestAnimationFrame(renderLoop)
    
    const delta = clock.value.getDelta()
    
    // 更新动画
    updateAnimations(delta)
    
    if (renderer.value && scene.value && camera.value) {
      renderer.value.render(scene.value, camera.value)
    }
  }

  // 更新动画（子类重写）
  const updateAnimations = (_delta: number) => {
    // 可重写的动画更新方法
  }

  // 销毁
  const dispose = () => {
    window.removeEventListener('resize', handleResize)
    cancelAnimationFrame(animationId.value)
    
    if (renderer.value) {
      renderer.value.dispose()
    }
    
    // 清理场景资源
    if (scene.value) {
      scene.value.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose()
          if (obj.material instanceof THREE.Material) {
            obj.material.dispose()
          }
        }
      })
    }
  }

  return {
    scene,
    camera,
    renderer,
    initScene,
    renderLoop,
    dispose,
    updateAnimations
  }
}