const moduleFiles = import.meta.glob('../modules/*/index.jsx', { eager: true })
const configFiles = import.meta.glob('../modules/*/config.js', { eager: true })

function App() {
  const modules = Object.entries(moduleFiles).map(([path, mod]) => {
    const configPath = path.replace('index.jsx', 'config.js')
    const config = configFiles[configPath]?.default
    return {
      Component: mod.default,
      config,
    }
  })

  const grid = {
    'top-left': null,
    'top-right': null,
    'middle-left': null,
    'middle-right': null,
    'bottom-left': null,
    'bottom-right': null,
  }

  modules.forEach(({ Component, config }) => {
    if (config?.position) grid[config.position] = <Component />
  })

  return (
    <div className="w-screen h-screen grid grid-cols-2 grid-rows-3 p-16 gap-6">
      <div className="flex items-start justify-start">{grid['top-left']}</div>
      <div className="flex items-start justify-end">{grid['top-right']}</div>
      <div className="flex items-start justify-start">{grid['middle-left']}</div>
      <div className="flex items-start justify-end">{grid['middle-right']}</div>
      <div className="flex items-end justify-start">{grid['bottom-left']}</div>
      <div className="flex items-end justify-end">{grid['bottom-right']}</div>
    </div>
  )
}

export default App