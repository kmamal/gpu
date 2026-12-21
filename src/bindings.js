const Fs = require('node:fs')
const Path = require('node:path')

const targets = [
	'linux-x64',
	'linux-arm64',
	'darwin-x64',
	'darwin-arm64',
	'win32-x64',
	'win32-arm64',
]

const docs = 'https://github.com/kmamal/gpu/blob/master/docs/building-from-source.md'

const load = () => {
	const { GPU_DIST } = process.env
	if (GPU_DIST) {
		return require(Path.resolve(GPU_DIST, 'dawn.node'))
	}

	const local = Path.join(__dirname, '../dist/dawn.node')
	if (Fs.existsSync(local)) {
		return require(local)
	}

	const target = `${process.platform}-${process.arch}`
	const name = `@kmamal/gpu-${target}`
	try {
		return require(name)
	}
	catch (error) {
		if (error.code !== 'MODULE_NOT_FOUND') { throw error }

		const lines = [ `Could not load the prebuilt binaries of @kmamal/gpu: ${name} is not installed.` ]
		const isMusl = process.platform === 'linux'
			&& !process.report?.getReport().header.glibcVersionRuntime
		if (isMusl) {
			lines.push("There are no prebuilt binaries for musl-based systems like Alpine Linux.")
		}
		else if (!targets.includes(target)) {
			lines.push(`There are no prebuilt binaries for ${target}. The supported targets are ${targets.join(', ')}.`)
		}
		else {
			lines.push(
				"Possible causes:",
				"- Optional dependencies were omitted (--omit=optional, --no-optional, or the npm config `omit`).",
				"- The lockfile was created on another platform. Reinstall with `npm install --include=optional`, or delete node_modules and the lockfile and install again.",
			)
		}
		lines.push(
			"To build from source instead, build in a clone of the repository and set GPU_DIST to its dist/ folder.",
			`See ${docs}`,
		)
		throw new Error(lines.join('\n'), { cause: error })
	}
}

module.exports = load()
