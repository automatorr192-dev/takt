import { useLayoutEffect, useRef } from 'react'
import { Matrix4, Quaternion, Vector3 } from 'three'
import type { InstancedMesh, MeshStandardMaterial } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type BraceletProps = {
  steel: MeshStandardMaterial
  polished: MeshStandardMaterial
}

export default function Bracelet({ steel, polished }: BraceletProps) {
  const middle = useRef<InstancedMesh>(null!)
  const sides = useRef<InstancedMesh>(null!)

  useLayoutEffect(() => {
    const middleGeometry = new RoundedBoxGeometry(.64, .283, .175, 3, .045)
    const sideGeometry = new RoundedBoxGeometry(.31, .295, .195, 3, .045)
    const middleMesh = middle.current
    const sideMesh = sides.current
    middleMesh.geometry = middleGeometry
    sideMesh.geometry = sideGeometry

    const axis = new Vector3(1, 0, 0)
    const position = new Vector3()
    const scale = new Vector3(1, 1, 1)
    const quaternion = new Quaternion()
    const groupMatrix = new Matrix4()
    const localMatrix = new Matrix4()
    const instanceMatrix = new Matrix4()
    let middleIndex = 0
    let sideIndex = 0

    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const angle = .12 + i * .20
        const radius = 1.58
        const width = .64 - i * .017
        const y = side * (1.46 + radius * (Math.sin(angle) - Math.sin(.12)))
        const z = -.04 + radius * (Math.cos(angle) - Math.cos(.12))
        position.set(0, y, z)
        quaternion.setFromAxisAngle(axis, -side * angle)
        scale.set(1, 1, 1)
        groupMatrix.compose(position, quaternion, scale)

        localMatrix.makeScale(width / .64, 1, 1)
        instanceMatrix.multiplyMatrices(groupMatrix, localMatrix)
        middleMesh.setMatrixAt(middleIndex++, instanceMatrix)

        for (const x of [-1, 1]) {
          localMatrix.makeTranslation(x * (width / 2 + .162), 0, -.016)
          instanceMatrix.multiplyMatrices(groupMatrix, localMatrix)
          sideMesh.setMatrixAt(sideIndex++, instanceMatrix)
        }
      }
    }

    for (const mesh of [middleMesh, sideMesh]) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingBox()
      mesh.computeBoundingSphere()
    }

    return () => {
      middleGeometry.dispose()
      sideGeometry.dispose()
    }
  }, [])

  return <group dispose={null}>
    <instancedMesh ref={middle} args={[undefined, undefined, 16]} material={polished} dispose={null} />
    <instancedMesh ref={sides} args={[undefined, undefined, 32]} material={steel} dispose={null} />
  </group>
}
