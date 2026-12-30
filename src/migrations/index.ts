import * as migration_20261230_101833_initial from './20261230_101833_initial'

export const migrations = [
  {
    up: migration_20261230_101833_initial.up,
    down: migration_20261230_101833_initial.down,
    name: '20261230_101833_initial',
  },
]
