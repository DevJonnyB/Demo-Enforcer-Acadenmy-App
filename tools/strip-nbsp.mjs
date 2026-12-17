#!/usr/bin/env node
/**
 * Strip non-breaking spaces (\u00A0), zero-width spaces (\u200B-\u200D, \uFEFF), and similar hidden chars
 * from provided files. If --all is passed, recursively process provided directories.
 */
import fs from 'node:fs'
import path from 'node:path'

const HIDDEN_CHARS_REGEX = /[\u00A0\u200B\u200C\u200D\uFEFF]/g

function stripHidden(content) {
  return content.replace(HIDDEN_CHARS_REGEX, ' ')
}

function processFile(filePath) {
  try {
    const original = fs.readFileSync(filePath, 'utf8')
    const cleaned = stripHidden(original)
    if (cleaned !== original) {
      fs.writeFileSync(filePath, cleaned, 'utf8')
      console.log(`[strip-nbsp] cleaned: ${filePath}`)
    }
  } catch (e) {
    // ignore binary or unreadable files
  }
}

function walk(dir, filterExt = ['.js', '.jsx', '.ts', '.tsx']) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(full, filterExt)
    } else if (filterExt.includes(path.extname(entry.name))) {
      processFile(full)
    }
  }
}

function run() {
  const args = process.argv.slice(2)
  const isAll = args.includes('--all')
  const targets = args.filter((a) => a !== '--all')

  if (isAll && targets.length > 0) {
    for (const t of targets) {
      const stat = fs.statSync(t)
      if (stat.isDirectory()) {
        walk(t)
      } else {
        processFile(t)
      }
    }
    return
  }

  // Default behavior: read file list from lint-staged via stdin or args
  if (!process.stdin.isTTY) {
    let buf = ''
    process.stdin.setEncoding('utf8')
    process.stdin.on('data', (chunk) => (buf += chunk))
    process.stdin.on('end', () => {
      const files = buf.split(/\r?\n/).filter(Boolean)
      for (const f of files) processFile(f)
    })
  } else if (targets.length > 0) {
    for (const f of targets) processFile(f)
  } else {
    console.log('Usage: node tools/strip-nbsp.mjs [--all] <paths...>')
  }
}

run()
