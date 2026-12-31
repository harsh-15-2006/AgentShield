
import { detectSensitiveInfo } from '../engine/detection/detectSensitiveInfo'
import { maskSensitiveInfo } from '../engine/masking/maskSensitiveInfo'
import { restoreSensitiveInfo } from '../engine/restoration/restoreSensitiveInfo'
import { preserveDetectionSelections } from '../engine/review/detectionSelection'

import type { MaskResult } from '../engine/masking/maskSensitiveInfo'
import type { DetectionResult } from '../types/detection'

import {
  createProtectionSession,
  updateProtectionSession
} from '../engine/session/protectionSession'

import type { ProtectionSession } from '../engine/session/protectionSession'

console.log('[AgentShield] ChatGPT protection engine loaded.')

let protectionPanel: HTMLDivElement | null = null
let currentResult: MaskResult | null = null
let activeSession: ProtectionSession | null = null

let currentPrompt = ''
let currentDetections: DetectionResult[] = []
let selectedDetectionIndexes = new Set<number>()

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

  const reviewList = document.createElement('div')
  reviewList.id = 'agentshield-review-list'

  Object.assign(reviewList.style, {
    display: 'none',
    marginTop: '12px',
    padding: '10px',
    borderRadius: '6px',
    background: '#1e293b'
  })

  const reviewHeading = document.createElement('div')
  reviewHeading.textContent = 'Review detected information'

  Object.assign(reviewHeading.style, {
    fontWeight: 'bold',
    marginBottom: '8px'
  })

  reviewList.append(reviewHeading)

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
    if (!currentResult || currentResult.mappings.length === 0) {
      feedback.textContent =
        'Select at least one detection before copying.'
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
    currentPrompt = ''
    currentDetections = []
    selectedDetectionIndexes.clear()

    responseInput.value = ''
    restoredOutput.textContent = ''
    restoredOutput.style.display = 'none'

    restoreFeedback.textContent = ''
    restoreSection.style.display = 'none'

    reviewList.replaceChildren(reviewHeading)
    reviewList.style.display = 'none'

    preview.textContent = ''
    preview.style.display = 'none'

    previewButton.style.display = 'none'
    copyButton.style.display = 'none'
    copyButton.disabled = false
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
    reviewList,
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

  const reviewList = protectionPanel.querySelector<HTMLDivElement>(
    '#agentshield-review-list'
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
    !status || !reviewList || !preview || !previewButton ||
    !copyButton || !clearButton || !feedback || !restoreSection ||
    !responseInput || !restoredOutput || !restoreFeedback
  ) {
    return
  }

  if (!prompt) {
    protectionPanel.style.display =
      activeSession ? 'block' : 'none'

    if (activeSession) {
      status.textContent = 'Protected prompt session active.'
    }

    return
  }

  const previousSession = activeSession

  activeSession = updateProtectionSession(
    activeSession,
    prompt
  )

  if (previousSession && !activeSession) {
    currentResult = null
    currentPrompt = ''
    currentDetections = []
    selectedDetectionIndexes.clear()

    clearButton.style.display = 'none'
    restoreSection.style.display = 'none'

    responseInput.value = ''
    restoredOutput.textContent = ''
    restoredOutput.style.display = 'none'
    restoreFeedback.textContent = ''
  }

  if (
    activeSession &&
    prompt === activeSession.maskedPrompt
  ) {
    currentResult = null

    status.textContent = 'Protected prompt session active.'

    reviewList.style.display = 'none'
    previewButton.style.display = 'none'
    copyButton.style.display = 'none'
    clearButton.style.display = 'inline-block'
    restoreSection.style.display = 'block'

    protectionPanel.style.display = 'block'
    return
  }

  const previousDetections = currentDetections
  const previousSelections = selectedDetectionIndexes

  currentPrompt = prompt
  currentDetections = detectSensitiveInfo(prompt)

  selectedDetectionIndexes = preserveDetectionSelections(
    previousDetections,
    previousSelections,
    currentDetections
  )

  responseInput.value = ''
  restoredOutput.textContent = ''
  restoredOutput.style.display = 'none'
  restoreFeedback.textContent = ''

  feedback.textContent = ''
  preview.style.display = 'none'
  preview.textContent = ''
  previewButton.textContent = 'Preview protection'

  reviewList.replaceChildren()

  if (currentDetections.length === 0) {
    currentResult = null

    status.textContent = 'No sensitive information detected.'

    reviewList.style.display = 'none'
    previewButton.style.display = 'none'
    copyButton.style.display = 'none'
    clearButton.style.display = 'none'
    restoreSection.style.display = 'none'

    protectionPanel.style.display = 'block'
    return
  }

  const reviewHeading = document.createElement('div')
  reviewHeading.textContent = 'Review detected information'

  Object.assign(reviewHeading.style, {
    fontWeight: 'bold',
    marginBottom: '8px'
  })

  reviewList.append(reviewHeading)
  reviewList.style.display = 'block'

  const updateProtectedPrompt = () => {
    const selectedDetections = currentDetections.filter(
      (_, index) => selectedDetectionIndexes.has(index)
    )

    currentResult = maskSensitiveInfo(
      currentPrompt,
      selectedDetections
    )

    preview.textContent = currentResult.maskedText

    const selectedCount = selectedDetectionIndexes.size
    const unselectedCount =
      currentDetections.length - selectedCount

    status.textContent =
      `${selectedCount} of ${currentDetections.length} detection(s) selected for protection.`

    copyButton.disabled = selectedCount === 0
    copyButton.style.opacity = selectedCount === 0 ? '0.5' : '1'

    if (selectedCount === 0) {
      feedback.textContent =
        'No information selected. Nothing will be masked.'
      feedback.style.color = '#f87171'
    } else if (unselectedCount > 0) {
      feedback.textContent =
        `Warning: ${unselectedCount} detected item(s) will remain unprotected in your copied prompt.`
      feedback.style.color = '#fbbf24'
    } else {
      feedback.textContent =
        'All detected information is selected for protection.'
      feedback.style.color = '#34d399'
    }
  }

  currentDetections.forEach((detection, index) => {
    const label = document.createElement('label')

    Object.assign(label.style, {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '8px',
      padding: '7px 0',
      cursor: 'pointer',
      borderBottom: '1px solid #334155'
    })

    const checkbox = document.createElement('input')
    checkbox.type = 'checkbox'
    checkbox.checked = selectedDetectionIndexes.has(index)
    checkbox.style.marginTop = '4px'

    const details = document.createElement('div')

    const category = document.createElement('div')
    category.textContent = detection.category

    Object.assign(category.style, {
      fontWeight: 'bold',
      fontSize: '12px'
    })

    const value = document.createElement('div')
    value.textContent = detection.value

    Object.assign(value.style, {
      color: '#cbd5e1',
      overflowWrap: 'anywhere'
    })

    details.append(category, value)
    label.append(checkbox, details)
    reviewList.append(label)

    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        selectedDetectionIndexes.add(index)
      } else {
        selectedDetectionIndexes.delete(index)
      }

      updateProtectedPrompt()
    })
  })

  updateProtectedPrompt()

  previewButton.style.display = 'inline-block'
  copyButton.style.display = 'inline-block'
  clearButton.style.display = 'none'
  restoreSection.style.display = 'none'

  protectionPanel.style.display = 'block'
}, true)
