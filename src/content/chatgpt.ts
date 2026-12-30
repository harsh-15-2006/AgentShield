
import { detectSensitiveInfo } from '../engine/detection/detectSensitiveInfo'
import { maskSensitiveInfo } from '../engine/masking/maskSensitiveInfo'
import { restoreSensitiveInfo } from '../engine/restoration/restoreSensitiveInfo'

import type { MaskResult } from '../engine/masking/maskSensitiveInfo'

import {
  createProtectionSession,
  updateProtectionSession
} from '../engine/session/protectionSession'

import type { ProtectionSession } from '../engine/session/protectionSession'

console.log('[AgentShield] ChatGPT protection engine loaded.')

let protectionPanel: HTMLDivElement | null = null
let currentResult: MaskResult | null = null
let activeSession: ProtectionSession | null = null

function createProtectionPanel(): HTMLDivElement {
  const panel = document.createElement('div')
  panel.id = 'agentshield-protection-panel'

  Object.assign(panel.style, {
    display: 'none',
    padding: '12px',
    marginTop: '10px',
    border: '1px solid #0d9488',
    borderRadius: '10px',
    background: '#10201f',
    color: '#ffffff',
    fontFamily: 'Arial, sans-serif',
    fontSize: '13px',
    lineHeight: '1.5',
    width: '100%',
    boxSizing: 'border-box'
  })

  const heading = document.createElement('div')
  heading.textContent = 'AgentShield Protection'

  Object.assign(heading.style, {
    fontWeight: 'bold',
    marginBottom: '6px'
  })

  const status = document.createElement('div')
  status.id = 'agentshield-status'

  const previewButton = document.createElement('button')
  previewButton.type = 'button'
  previewButton.textContent = 'Preview protection'

  const copyButton = document.createElement('button')
  copyButton.type = 'button'
  copyButton.textContent = 'Copy protected prompt'

  const clearButton = document.createElement('button')
  clearButton.type = 'button'
  clearButton.id = 'agentshield-clear-button'
  clearButton.textContent = 'Clear protected data'
  clearButton.style.display = 'none'

  const buttonStyle = {
    marginTop: '10px',
    marginRight: '8px',
    padding: '7px 12px',
    border: 'none',
    borderRadius: '6px',
    background: '#0d9488',
    color: '#ffffff',
    cursor: 'pointer'
  }

  Object.assign(previewButton.style, buttonStyle)
  Object.assign(copyButton.style, buttonStyle)

  Object.assign(clearButton.style, buttonStyle, {
    background: '#b45309'
  })

  const preview = document.createElement('pre')
  preview.id = 'agentshield-preview'

  Object.assign(preview.style, {
    display: 'none',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
    padding: '10px',
    marginTop: '10px',
    borderRadius: '6px',
    background: '#1e293b',
    color: '#ffffff'
  })

  const feedback = document.createElement('div')
  feedback.id = 'agentshield-feedback'
  feedback.style.marginTop = '8px'

  const restoreSection = document.createElement('div')
  restoreSection.id = 'agentshield-restore-section'

  Object.assign(restoreSection.style, {
    display: 'none',
    marginTop: '16px'
  })

  const restoreHeading = document.createElement('div')
  restoreHeading.textContent = 'Restore AI response'

  Object.assign(restoreHeading.style, {
    fontWeight: 'bold',
    marginBottom: '6px'
  })

  const responseInput = document.createElement('textarea')
  responseInput.id = 'agentshield-response-input'
  responseInput.placeholder =
    'Paste the AI response containing placeholders here...'

  Object.assign(responseInput.style, {
    width: '100%',
    minHeight: '90px',
    padding: '10px',
    boxSizing: 'border-box',
    borderRadius: '6px',
    background: '#1e293b',
    color: '#ffffff',
    border: '1px solid #475569',
    resize: 'vertical'
  })

  const restoreButton = document.createElement('button')
  restoreButton.type = 'button'
  restoreButton.textContent = 'Restore response'

  Object.assign(restoreButton.style, buttonStyle)

  const restoreFeedback = document.createElement('div')
  restoreFeedback.id = 'agentshield-restore-feedback'
  restoreFeedback.style.marginTop = '8px'

  const restoredOutput = document.createElement('pre')
  restoredOutput.id = 'agentshield-restored-output'

  Object.assign(restoredOutput.style, {
    display: 'none',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
    padding: '10px',
    marginTop: '10px',
    borderRadius: '6px',
    background: '#1e293b',
    color: '#ffffff'
  })

  previewButton.addEventListener('click', () => {
    const isHidden = preview.style.display === 'none'

    preview.style.display = isHidden ? 'block' : 'none'
    previewButton.textContent = isHidden
      ? 'Hide preview'
      : 'Preview protection'
  })

  copyButton.addEventListener('click', async () => {
    if (!currentResult) {
      feedback.textContent = 'Scan a prompt before copying.'
      return
    }

    try {
      await navigator.clipboard.writeText(
        currentResult.maskedText
      )

      activeSession = createProtectionSession(
        currentResult.maskedText,
        currentResult.mappings
      )

      clearButton.style.display = 'inline-block'
      restoreSection.style.display = 'block'

      feedback.textContent =
        'Protected prompt copied. Your protection session is active.'

      status.textContent = 'Protected prompt session active.'
    } catch {
      feedback.textContent =
        'Clipboard access failed. Copy the preview manually.'
    }
  })

  restoreButton.addEventListener('click', () => {
    const response = responseInput.value

    if (!response.trim()) {
      restoreFeedback.textContent = 'Paste an AI response first.'
      restoredOutput.style.display = 'none'
      return
    }

    if (!activeSession || activeSession.mappings.length === 0) {
      restoreFeedback.textContent =
        'No active protection session is available.'
      restoredOutput.style.display = 'none'
      return
    }

    const restored = restoreSensitiveInfo(
      response,
      activeSession.mappings
    )

    restoredOutput.textContent = restored
    restoredOutput.style.display = 'block'

    restoreFeedback.textContent =
      'Response restored locally. Review it before using or sharing it.'
  })

  clearButton.addEventListener('click', () => {
    activeSession = null
    currentResult = null

    responseInput.value = ''
    restoredOutput.textContent = ''
    restoredOutput.style.display = 'none'

    restoreFeedback.textContent = ''
    restoreSection.style.display = 'none'

    preview.textContent = ''
    preview.style.display = 'none'
    previewButton.style.display = 'none'
    copyButton.style.display = 'none'
    previewButton.textContent = 'Preview protection'

    clearButton.style.display = 'none'

    feedback.textContent = 'Protected data cleared.'
    status.textContent = 'No active protection session.'
  })

  restoreSection.append(
    restoreHeading,
    responseInput,
    restoreButton,
    restoreFeedback,
    restoredOutput
  )

  panel.append(
    heading,
    status,
    previewButton,
    copyButton,
    clearButton,
    feedback,
    preview,
    restoreSection
  )

  return panel
}

document.addEventListener('input', (event) => {
  const target = event.target

  if (
    !(target instanceof HTMLElement) ||
    !target.matches('[contenteditable="true"][role="textbox"]')
  ) {
    return
  }

  const prompt = target.innerText.trim()

  if (!protectionPanel) {
    protectionPanel = createProtectionPanel()
  }

  const anchor = target.closest('form') ?? target.parentElement

  if (!anchor) {
    return
  }

  if (
    protectionPanel.parentElement !== anchor.parentElement ||
    protectionPanel.previousElementSibling !== anchor
  ) {
    anchor.insertAdjacentElement('afterend', protectionPanel)
  }

  const status = protectionPanel.querySelector<HTMLDivElement>(
    '#agentshield-status'
  )

  const preview = protectionPanel.querySelector<HTMLPreElement>(
    '#agentshield-preview'
  )

  const previewButton = protectionPanel.querySelector<HTMLButtonElement>(
    '#agentshield-protection-panel button'
  )

  const copyButton = protectionPanel.querySelectorAll<HTMLButtonElement>(
    'button'
  )[1]

  const clearButton = protectionPanel.querySelector<HTMLButtonElement>(
    '#agentshield-clear-button'
  )

  const feedback = protectionPanel.querySelector<HTMLDivElement>(
    '#agentshield-feedback'
  )

  const restoreSection = protectionPanel.querySelector<HTMLDivElement>(
    '#agentshield-restore-section'
  )

  const responseInput = protectionPanel.querySelector<HTMLTextAreaElement>(
    '#agentshield-response-input'
  )

  const restoredOutput = protectionPanel.querySelector<HTMLPreElement>(
    '#agentshield-restored-output'
  )

  const restoreFeedback = protectionPanel.querySelector<HTMLDivElement>(
    '#agentshield-restore-feedback'
  )

  if (
    !status || !preview || !previewButton || !copyButton ||
    !clearButton || !feedback || !restoreSection ||
    !responseInput || !restoredOutput || !restoreFeedback
  ) {
    return
  }

  // Preserve the session when ChatGPT clears the composer.
  if (!prompt) {
    protectionPanel.style.display =
      activeSession ? 'block' : 'none'

    if (activeSession) {
      status.textContent = 'Protected prompt session active.'
    }

    return
  }

  // Update or invalidate the current protection session.
  const previousSession = activeSession

  activeSession = updateProtectionSession(
    activeSession,
    prompt
  )

  if (previousSession && !activeSession) {
    currentResult = null

    clearButton.style.display = 'none'
    restoreSection.style.display = 'none'

    responseInput.value = ''
    restoredOutput.textContent = ''
    restoredOutput.style.display = 'none'
    restoreFeedback.textContent = ''
  }

  // Keep the session when the exact protected prompt remains.
  if (
    activeSession &&
    prompt === activeSession.maskedPrompt
  ) {
    currentResult = null

    status.textContent = 'Protected prompt session active.'

    previewButton.style.display = 'none'
    copyButton.style.display = 'none'
    clearButton.style.display = 'inline-block'
    restoreSection.style.display = 'block'

    protectionPanel.style.display = 'block'
    return
  }

  const detections = detectSensitiveInfo(prompt)

  responseInput.value = ''
  restoredOutput.textContent = ''
  restoredOutput.style.display = 'none'
  restoreFeedback.textContent = ''

  feedback.textContent = ''
  preview.style.display = 'none'
  preview.textContent = ''
  previewButton.textContent = 'Preview protection'

  if (detections.length === 0) {
    currentResult = null

    status.textContent = 'No sensitive information detected.'

    previewButton.style.display = 'none'
    copyButton.style.display = 'none'
    clearButton.style.display = 'none'
    restoreSection.style.display = 'none'

    protectionPanel.style.display = 'block'
    return
  }

  const result = maskSensitiveInfo(prompt, detections)
  currentResult = result

  const categories = [...new Set(
    detections.map((item) => item.category)
  )]

  status.textContent =
    `${detections.length} sensitive item(s) detected: ${categories.join(', ')}`

  preview.textContent = result.maskedText

  previewButton.style.display = 'inline-block'
  copyButton.style.display = 'inline-block'
  clearButton.style.display = 'none'
  restoreSection.style.display = 'none'

  protectionPanel.style.display = 'block'
}, true)
