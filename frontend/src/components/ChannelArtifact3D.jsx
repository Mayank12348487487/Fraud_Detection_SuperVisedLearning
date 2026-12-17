import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import styles from './ChannelArtifact3D.module.css'

/**
 * Compact interactive 3D physical payment instrument that swaps geometry
 * dynamically for CASH_OUT, TRANSFER, PAYMENT, and DEBIT.
 */
export default function ChannelArtifact3D({ txType = 'CASH_OUT', theme = 'paper' }) {
    const mountRef = useRef(null)
    const propsRef = useRef({ txType, theme })
    const hoverRef = useRef(false)

    useEffect(() => {
        propsRef.current = { txType, theme }
    }, [txType, theme])

    useEffect(() => {
        const container = mountRef.current
        if (!container) return

        const width = container.clientWidth || 104
        const height = container.clientHeight || 84

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50)
        camera.position.set(0, 0.25, 4.1)

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.setSize(width, height)
        container.innerHTML = ''
        container.appendChild(renderer.domElement)

        scene.add(new THREE.AmbientLight(0xffffff, 0.9))
        const key = new THREE.DirectionalLight(0xfff5e4, 2.2)
        key.position.set(3, 4, 4)
        scene.add(key)
        const fill = new THREE.DirectionalLight(0xcbd5e1, 1.1)
        fill.position.set(-4, -2, 2)
        scene.add(fill)

        const primaryMat = new THREE.MeshStandardMaterial({
            color: 0xb84a1e,
            metalness: 0.72,
            roughness: 0.26,
        })
        const secondaryMat = new THREE.MeshStandardMaterial({
            color: 0x1d3e6e,
            metalness: 0.65,
            roughness: 0.32,
        })
        const brassMat = new THREE.MeshStandardMaterial({
            color: 0xd4a853,
            metalness: 0.85,
            roughness: 0.2,
        })

        // Build 4 distinct 3D models inside groups and cross-scale between them
        const groups = {}

        // 1. CASH_OUT: Vault Ingot / Key Prism
        const cashGroup = new THREE.Group()
        const ingot = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 0.52, 6), primaryMat)
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.06, 12, 36), brassMat)
        collar.rotation.x = Math.PI / 2
        cashGroup.add(ingot, collar)
        scene.add(cashGroup)
        groups.CASH_OUT = cashGroup

        // 2. TRANSFER: Twin Interlocked Torus Links
        const transferGroup = new THREE.Group()
        const linkA = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.12, 16, 42), primaryMat)
        linkA.position.x = -0.26
        linkA.rotation.y = Math.PI / 4
        const linkB = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.12, 16, 42), secondaryMat)
        linkB.position.x = 0.26
        linkB.rotation.x = Math.PI / 3
        transferGroup.add(linkA, linkB)
        scene.add(transferGroup)
        groups.TRANSFER = transferGroup

        // 3. PAYMENT: Embossed 3D Smart Card Slab with EMV Chip
        const payGroup = new THREE.Group()
        const slab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.96, 0.08), secondaryMat)
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.51, 0.16, 0.09), primaryMat)
        stripe.position.y = 0.24
        const chip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.1), brassMat)
        chip.position.set(-0.38, -0.05, 0.01)
        payGroup.add(slab, stripe, chip)
        scene.add(payGroup)
        groups.PAYMENT = payGroup

        // 4. DEBIT: Milled Ledger Coin
        const debitGroup = new THREE.Group()
        const coinBody = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.14, 32), brassMat)
        coinBody.rotation.x = Math.PI / 2
        const coinRim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 12, 42), primaryMat)
        const coinCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), secondaryMat)
        debitGroup.add(coinBody, coinRim, coinCore)
        scene.add(debitGroup)
        groups.DEBIT = debitGroup

        // Initialize scales
        Object.keys(groups).forEach((k) => {
            groups[k].scale.setScalar(k === propsRef.current.txType ? 1 : 0.001)
            groups[k].visible = k === propsRef.current.txType
        })

        let frameId = 0
        const clock = new THREE.Clock()

        const animate = () => {
            frameId = requestAnimationFrame(animate)
            const dt = Math.min(clock.getDelta(), 0.05)
            const elapsed = clock.elapsedTime
            const { txType: currentType, theme: currentTheme } = propsRef.current

            const isObsidian = currentTheme === 'obsidian'
            primaryMat.color.lerp(new THREE.Color(isObsidian ? 0xd98245 : 0xb84a1e), 0.1)
            secondaryMat.color.lerp(new THREE.Color(isObsidian ? 0x2c2924 : 0x1d3e6e), 0.1)

            const speed = hoverRef.current ? 2.6 : 0.9

            Object.entries(groups).forEach(([key, grp]) => {
                const isActive = key === currentType
                const target = isActive ? 1.0 : 0.001
                const nextScale = THREE.MathUtils.lerp(grp.scale.x, target, 0.18)
                grp.scale.setScalar(nextScale)
                grp.visible = nextScale > 0.02

                if (grp.visible) {
                    grp.rotation.y += dt * speed
                    grp.rotation.x = Math.sin(elapsed * 1.3) * 0.22
                }
            })

            renderer.render(scene, camera)
        }
        animate()

        return () => {
            cancelAnimationFrame(frameId)
            renderer.dispose()
        }
    }, [])

    return (
        <div
            ref={mountRef}
            className={styles.artifactBox}
            onMouseEnter={() => { hoverRef.current = true }}
            onMouseLeave={() => { hoverRef.current = false }}
            title={`3D Artifact: ${txType}`}
        />
    )
}
