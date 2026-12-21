const Fs = require('node:fs')
const Path = require('node:path')

const dir = {}
dir.root = Path.resolve(__dirname, '../..')
dir.depotTools = Path.join(dir.root, 'depot_tools')
dir.dawn = Path.join(dir.root, 'dawn')
dir.abseil = Path.join(dir.root, 'dawn/third_party/abseil-cpp')
dir.build = Path.join(dir.root, 'build')
dir.dist = Path.join(dir.root, 'dist')
dir.publish = Path.join(dir.root, 'publish')

const pkgPath = Path.join(dir.root, 'package.json')
const pkg = JSON.parse(Fs.readFileSync(pkgPath).toString())
const version = pkg.version
const isPrerelease = version.includes('-')
const [ , owner, repo ] = pkg.repository.url.match(/([^/:]+)\/([^/]+)\.git$/u)

const { platform, arch } = process
const targetArch = process.env.CROSS_COMPILE_ARCH || arch
const getAssetName = (p, a) => `dawn-v${version}-${p}-${a}.tar.gz`
const assetName = getAssetName(platform, targetArch)

const targets = [
	[ 'linux', 'x64' ],
	[ 'linux', 'arm64' ],
	[ 'darwin', 'x64' ],
	[ 'darwin', 'arm64' ],
	[ 'win32', 'x64' ],
	[ 'win32', 'arm64' ],
]

const { config: { depotTools, dawn } } = pkg
depotTools.env = platform === 'win32' ? {
	DEPOT_TOOLS_WIN_TOOLCHAIN: '0',
	PATH: `${dir.depotTools};${process.env.PATH}`,
} : {
	PATH: `${dir.depotTools}:${process.env.PATH}`,
}

module.exports = {
	dir,
	version,
	isPrerelease,
	owner,
	repo,
	platform,
	arch,
	targetArch,
	getAssetName,
	assetName,
	targets,
	pkg,
	depotTools,
	dawn,
}
