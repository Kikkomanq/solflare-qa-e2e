import { spawnSync } from 'node:child_process'
import { MUTATIONS } from '../test/utils/mutations.ts'

const extraArgs = process.argv.slice(2)

function runTest(mutationArgs: string[]): boolean {
    const wdio = 'node_modules/@wdio/cli/bin/wdio.js'
    const result = spawnSync(process.execPath, [wdio, 'run', './wdio.conf.ts', ...extraArgs, ...mutationArgs], {
        stdio: 'ignore',
    })
    return result.status === 0
}

console.log('Baseline (no mutation)...')
if (!runTest([])) {
    console.log('Baseline FAILED - fix the test first (run "npm test" to see why).')
    process.exit(1)
}
console.log('Baseline passed.\n')

const survivors: string[] = []
for (const [name, mutation] of Object.entries(MUTATIONS)) {
    process.stdout.write(`${name.padEnd(28)} `)
    const passed = runTest([`--mutation=${name}`])
    if (passed) {
        survivors.push(name)
        console.log(`SURVIVED  <- test missed: ${mutation.description}`)
    } else {
        console.log(`killed    (should be caught by ${mutation.caughtBy})`)
    }
}

const total = Object.keys(MUTATIONS).length
console.log(`\nMutation score: ${total - survivors.length}/${total} killed`)
if (survivors.length > 0) {
    console.log(`To investigate one, run: npm test -- --mutation=${survivors[0]}`)
    process.exit(1)
}
