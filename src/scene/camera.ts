/*
 *   camera.tsx
 *   solar-system-3js
 * 
 *   Created by Fatih Balsoy on 5/4/23
 *   Copyright © 2023 Fatih Balsoy. All rights reserved.
 */

import * as THREE from "three"
import Planet from "../objects/planet"
import AppScene from "../scene"
import Settings from "../settings"
import Star from "../objects/star"
import Planets from "../objects/planets"
import { Easing, Group, Tween } from "@tweenjs/tween.js"

class SceneCamera extends THREE.PerspectiveCamera {
    static tweens = new Group()
    isAnimating: boolean = false

    private resetSpeeds() {
        AppScene.controls.zoomSpeed = 1
        AppScene.controls.rotateSpeed = 1
    }

    update() {
        let camera = this
        let object = Settings.lookAt
        if (object instanceof Planet) {
            AppScene.controls.minDistance = object.getRadius()
            // TODO: Use the fov distance calculated in SceneCamera.flyTo()?
            let start = 1 * object.radius / Planets.earth.radius
            let radius = object.getRadius()
            let distance = camera.position.distanceTo(object.position) - radius
            if (distance < start) {
                const speedFactor = distance / start
                AppScene.controls.zoomSpeed = speedFactor
                AppScene.controls.rotateSpeed = speedFactor
            } else {
                this.resetSpeeds()
            }
        } else {
            this.resetSpeeds()
        }
    }

    /**
     * Animates the camera from its current target to the given target.
     * 
     * @param object The object for the camera to target
     * @param duration The time it takes for the animation to play in milliseconds
     */
    animateLookAt(object: Planet | Star, duration: number) {
        let camera = this
        let nextPlanetCoords = object.position
        // Convert current planet coordinates to data type accepted by TWEEN
        let currentPlanetCoords = Settings.lookAt.position
        let cameraLookCoords = { x: currentPlanetCoords.x, y: currentPlanetCoords.y, z: currentPlanetCoords.z }

        new Tween(cameraLookCoords, SceneCamera.tweens)
            .to({ x: nextPlanetCoords.x, y: nextPlanetCoords.y, z: nextPlanetCoords.z })
            .duration(duration)
            .easing(Easing.Cubic.InOut)
            .onStart(() => {
                this.isAnimating = true
                Settings.lookAt = object
            })
            .onUpdate(() => {
                AppScene.controls.target = new THREE.Vector3(cameraLookCoords.x, cameraLookCoords.y, cameraLookCoords.z)
            })
            .onComplete(() => {
                this.isAnimating = false
            })
            .start()
    }

    /**
     * Moves the camera from its current position to a position 
     * near the given planet. Keeping the planet in its field of view.
     * 
     * @param planet The planet in which the camera flies to.
     * @param duration The time it takes for the animation to play in milliseconds.
     */
    flyTo(planet: Planet, duration: number) {
        const camera = this
        const p = planet.position
        const fovScale = planet.id == "saturn" ? 0.3 : 0.5
        const fovRadians = camera.fov * Math.PI / 180
        const radius = planet.getRadius()
        const distance = Math.sqrt(
            Math.pow(radius / Math.tan(fovRadians * fovScale / 2), 2) + Math.pow(radius, 2)
        )

        const toPlanet = new THREE.Vector3(
            p.x - camera.position.x,
            p.y - camera.position.y,
            p.z - camera.position.z
        )
        const length = toPlanet.length()
        console.log("flyTo", planet.id, { planetPos: { x: p.x, y: p.y, z: p.z }, radius, distance, length })

        if (!isFinite(length) || length === 0) {
            console.warn("flyTo aborted: camera and target are at the same point or position is NaN")
            return
        }

        const newCoords = new THREE.Vector3(
            camera.position.x + toPlanet.x * (length - distance) / length,
            camera.position.y + toPlanet.y * (length - distance) / length,
            camera.position.z + toPlanet.z * (length - distance) / length
        )

        if (duration <= 0) {
            camera.position.copy(newCoords)
            return
        }

        const cameraCoords = { x: camera.position.x, y: camera.position.y, z: camera.position.z }
        new Tween(cameraCoords, SceneCamera.tweens)
            .to({ x: newCoords.x, y: newCoords.y, z: newCoords.z })
            .duration(duration)
            .easing(Easing.Cubic.InOut)
            .onStart(() => { this.isAnimating = true })
            .onUpdate(() => { camera.position.set(cameraCoords.x, cameraCoords.y, cameraCoords.z) })
            .onComplete(() => { this.isAnimating = false })
            .start()
    }
}
export default SceneCamera