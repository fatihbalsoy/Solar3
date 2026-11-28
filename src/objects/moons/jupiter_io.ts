/*
 *   jupiter_io.ts
 *   solar-system-3js
 * 
 *   Created by Fatih Balsoy on 5/1/23
 *   Copyright © 2023 Fatih Balsoy. All rights reserved.
 */

import * as THREE from "three";
import JupiterMoon from "./jupiter_moon";
import { Quality, Settings } from "../../settings";
import Planet from "../planet";
import AppScene from "../../scene";

class Io extends JupiterMoon {
    constructor() {
        const id = "io"

        //? -- TEXTURES -- ?//
        const textureLoader = new THREE.TextureLoader(AppScene.loadingManager)
        const texture = textureLoader.load(Planet.getTexturePath(id))
        const lowTexture = textureLoader.load(Planet.getTexturePath(id, Quality.low))

        texture.colorSpace = THREE.SRGBColorSpace
        lowTexture.colorSpace = THREE.SRGBColorSpace
        
        //? -- MATERIAL -- ?//
        const material = new THREE.MeshStandardMaterial()
        material.map = texture

        //? -- GEOMETRY -- ?//
        const geometry = new THREE.SphereGeometry(1, 64, 64)
        geometry.clearGroups()
        geometry.addGroup(0, Infinity, 0)
        super(id, [material], geometry, lowTexture);
    }
}
export default Io