// scratch/audit-icons.mjs
import fs from 'fs'
import path from 'path'

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath)
  files.forEach((file) => {
    const fullPath = path.join(dirPath, file)
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles)
    } else if (file.endsWith('.jsx') || file.endsWith('.js') || file.endsWith('.tsx') || file.endsWith('.ts')) {
      arrayOfFiles.push(fullPath)
    }
  })
  return arrayOfFiles
}

const files = getAllFiles('src')
const missingIcons = []

files.forEach((filePath) => {
  const content = fs.readFileSync(filePath, 'utf8')
  
  // Find all JSX icon usages like <FiSomething
  const iconUsages = [...content.matchAll(/<([A-[#Z][a-zA-Z0-9]+)/g)].map(m => m[1])
  const uniqueUsages = [...new Set(iconUsages)].filter(name => 
    name.startsWith('Fi') || name.startsWith('Fa') || name.startsWith('Md') || 
    name.startsWith('Io') || name.startsWith('Ri') || name.startsWith('Hi') ||
    name.startsWith('Bi') || name.startsWith('Ai') || name.startsWith('Bs') ||
    name.startsWith('Tb') || name.startsWith('Ci') || name.startsWith('Go')
  )

  uniqueUsages.forEach(iconName => {
    // Check if iconName is imported in file
    const regex = new RegExp(`\\b${iconName}\\b`)
    if (!regex.test(content.split('import')[1] ? content.substring(0, content.lastIndexOf('import')) + content.substring(0, content.indexOf('export')) : content)) {
      // Check if imported anywhere in file header
      const importedLines = content.split('\n').filter(line => line.includes('import'))
      const isImported = importedLines.some(line => line.includes(iconName))
      if (!isImported) {
        missingIcons.push({ file: filePath, icon: iconName })
      }
    }
  })
})

console.log('--- MISSING ICONS AUDIT REPORT ---')
if (missingIcons.length === 0) {
  console.log('No missing icon imports found!')
} else {
  missingIcons.forEach(item => {
    console.log(`[MISSING IMPORT] ${item.file}: <${item.icon} /> is used but not imported!`)
  })
}
