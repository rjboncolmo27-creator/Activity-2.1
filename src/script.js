import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as dat from 'lil-gui'

/**
 * Base
 */
// Debug UI
const gui = new dat.GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Vector3
 * A Vector3 without parameters will have x, y, and z = 0 (center of the scene)
 */
const defaultVector = new THREE.Vector3()
console.log('Default Vector3:', defaultVector)

/**
 * Lights
 */
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
scene.add(ambientLight)

const pointLight = new THREE.PointLight(0xffffff, 0.5)
pointLight.position.set(2, 3, 4)
scene.add(pointLight)

/**
 * SpotLight
 * Works like a flashlight: a cone of light starting at a point and directed toward a target.
 */
const spotLight = new THREE.SpotLight(0x78ff00, 1, 10, Math.PI * 0.2, 0.3, 1)
spotLight.position.set(0, 2, 3)
scene.add(spotLight)

// Aim the spotlight target
spotLight.target.position.set(-0.75, 0, 0)
scene.add(spotLight.target)

// Helper to visualize spotlight cone
const spotLightHelper = new THREE.SpotLightHelper(spotLight)
scene.add(spotLightHelper)

/**
 * lil-gui controls for SpotLight
 */
const lightFolder = gui.addFolder('SpotLight')

// Color control
lightFolder.addColor({ color: spotLight.color.getHex() }, 'color').name('Color').onChange(value => {
    spotLight.color.set(value)
    spotLightHelper.update()
})

// Main light properties
lightFolder.add(spotLight, 'intensity').min(0).max(5).step(0.01).name('Intensity')
lightFolder.add(spotLight, 'distance').min(0).max(20).step(0.1).name('Distance')
lightFolder.add(spotLight, 'angle').min(0).max(Math.PI / 2).step(0.01).name('Angle').onChange(() => spotLightHelper.update())
lightFolder.add(spotLight, 'penumbra').min(0).max(1).step(0.01).name('Penumbra')
lightFolder.add(spotLight, 'decay').min(0).max(5).step(0.01).name('Decay')

// Position folder
const posFolder = lightFolder.addFolder('Position')
posFolder.add(spotLight.position, 'x').min(-5).max(5).step(0.01).name('X')
posFolder.add(spotLight.position, 'y').min(-5).max(5).step(0.01).name('Y')
posFolder.add(spotLight.position, 'z').min(-5).max(5).step(0.01).name('Z')

// Target folder
const targetFolder = lightFolder.addFolder('Target')
targetFolder.add(spotLight.target.position, 'x').min(-5).max(5).step(0.01).name('Target X').onChange(() => spotLightHelper.update())
targetFolder.add(spotLight.target.position, 'y').min(-5).max(5).step(0.01).name('Target Y').onChange(() => spotLightHelper.update())
targetFolder.add(spotLight.target.position, 'z').min(-5).max(5).step(0.01).name('Target Z').onChange(() => spotLightHelper.update())

/**
 * Objects
 */
const material = new THREE.MeshStandardMaterial({ color: 0x0077ff, roughness: 0.4 })

const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), material)
sphere.position.x = -1.5

const cube = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), material)

const torus = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.2, 32, 64), material)
torus.position.x = 1.5

const plane = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), material)
plane.rotation.x = -Math.PI * 0.5
plane.position.y = -0.65

scene.add(sphere, cube, torus, plane)

/**
 * lil-gui controls for Object Material
 */
const materialFolder = gui.addFolder('Object Material')

// Object color controller
const materialColor = { color: material.color.getHex() }
materialFolder.addColor(materialColor, 'color').name('Color').onChange(value => {
    material.color.set(value)
})

// Roughness and metalness for visual effects
materialFolder.add(material, 'roughness').min(0).max(1).step(0.01)
materialFolder.add(material, 'metalness').min(0).max(1).step(0.01)

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.set(1, 1, 2)
scene.add(camera)

// OrbitControls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({ canvas })
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animate
 */
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    // Rotate objects
    sphere.rotation.y = cube.rotation.y = torus.rotation.y = 0.1 * elapsedTime
    sphere.rotation.x = cube.rotation.x = torus.rotation.x = 0.15 * elapsedTime

    // Update helper + controls
    spotLightHelper.update()
    controls.update()

    // Render
    renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}

tick()