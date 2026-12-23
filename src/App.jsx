const moduleFiles = import.meta.glob('../modules/*/index.jsx', { eager: true })
const configFiles = import.meta.glob('../modules/*/config.js', { eager: true })

function App() {
  // config.js의 enabled가 true인 모듈만 화면에 올린다 (기본은 안 보임)
  const modules = Object.entries(moduleFiles)
    .map(([path, mod]) => ({
      path,
      Component: mod.default,
      config: configFiles[path.replace('index.jsx', 'config.js')]?.default,
    }))
    .filter(({ config }) => config?.enabled)

  const grid = {
    'top-left': null,
    'top-right': null,
    'top-center': null,
    'middle-left': null,
    'middle-right': null,
    'bottom-left': null,
    'bottom-right': null,
    'bottom-center': null,
    center: null,
    overlay: null,
  }

  modules.forEach(({ path, Component, config }) => {
    if (config?.position) (grid[config.position] ||= []).push(<Component key={path} />)
  })

  return (
    <div className="w-screen h-screen grid grid-cols-2 grid-rows-3 p-8 gap-6">
      <div className="flex items-start justify-start">{grid['top-left']}</div>
      {/* 가로 화면은 높이가 낮아 오른쪽 위 칸이 가운데 칸까지 쓴다 */}
      <div className="flex items-start justify-end landscape:row-span-2">{grid['top-right']}</div>
      <div className="flex flex-col items-start justify-start">{grid['middle-left']}</div>
      <div className={`flex items-start justify-end ${grid['middle-right'] ? '' : 'landscape:hidden'}`}>{grid['middle-right']}</div>
      <div className="flex items-end justify-start">{grid['bottom-left']}</div>
      <div className="flex items-end justify-end">{grid['bottom-right']}</div>
      {/* 격자와 상관없이 화면 정중앙에 띄운다 */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">{grid.center}</div>
      <div className="absolute inset-x-0 top-8 flex justify-center pointer-events-none">{grid['top-center']}</div>
      <div className="absolute inset-x-0 bottom-8 flex justify-center pointer-events-none">{grid['bottom-center']}</div>
      {grid.overlay}
    </div>
  )
}

export default App