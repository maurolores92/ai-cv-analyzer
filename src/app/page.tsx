"use client";

import React, { useCallback, useEffect, useState } from 'react'
import { Alert, Box, Button, Card, CardContent, Chip, Container, Divider, Grid, LinearProgress, Stack, Typography } from '@mui/material'
import { Icon } from '@iconify/react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import axios from 'axios'

let pdfConfigured = false

const getPdfjs = async () => {
  const pdfjs = await import('pdfjs-dist')
  if (!pdfConfigured) {
    pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`
    pdfConfigured = true
  }

  return pdfjs
}

type StoredAnalysis = {
  analysis: string
  wordCount: number
  fileName: string
  analyzedAt: string
}

const storageKey = 'cvAnalyzer:lastResult'

const extractTextFromPdf = async (file: File) => {
  const { getDocument } = await getPdfjs()
  const data = await file.arrayBuffer()
  const pdf = await getDocument({ data }).promise
  let fullText = ''

  for (let i = 1; i <= pdf.numPages; i += 1) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const strings = content.items
      .map((item: any) => {
        if (typeof item.str === 'string') {
          return item.str
        }

        return ''
      })
      .join(' ')

    fullText += `\n${strings}`
  }

  return fullText.trim()
}

const CVAnalyzerView = () => {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<StoredAnalysis | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const raw = localStorage.getItem(storageKey)
    if (!raw) return

    try {
      const parsed = JSON.parse(raw) as StoredAnalysis
      setResult(parsed)
    } catch {
      localStorage.removeItem(storageKey)
    }
  }, [])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null
    setFile(nextFile)
    setError(null)
  }

  const handleAnalyze = useCallback(async () => {
    if (!file) return
    setLoading(true)
    setError(null)

    try {
      const text = await extractTextFromPdf(file)
      if (!text) {
        throw new Error('No se pudo leer texto. Usa un PDF digital.')
      }

      const limitedText = text.slice(0, 15000)

      const response = await axios.post('/api/analyze-cv', { text: limitedText })

      const payload: StoredAnalysis = {
        analysis: response.data.analysis,
        wordCount: text.split(/\s+/).filter(Boolean).length,
        fileName: file.name,
        analyzedAt: new Date().toISOString()
      }

      setResult(payload)
      if (typeof window !== 'undefined') {
        localStorage.setItem(storageKey, JSON.stringify(payload))
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Error al analizar el PDF')
    } finally {
      setLoading(false)
    }
  }, [file])

  const handleClear = () => {
    setResult(null)
    if (typeof window !== 'undefined') {
      localStorage.removeItem(storageKey)
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 6 }}>
      <Container maxWidth='md'>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant='h3' component='h1' gutterBottom sx={{ fontWeight: 800 }}>
            CV Analyzer (PDF)
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 720, mx: 'auto' }}>
            Analisis local y gratuito. El PDF no se sube al servidor.
          </Typography>
        </Box>

        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant='h5' sx={{ mb: 2, fontWeight: 'bold' }}>
              ⚡ Tecnologias y Herramientas de CV Analyzer
            </Typography>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='subtitle1' sx={{ mb: 1, fontWeight: 'bold' }}>
                  Frontend
                </Typography>
                <Stack direction='row' spacing={1} sx={{ rowGap: 1, columnGap: 1, flexWrap: 'wrap' }}>
                  <Chip label='React' size='small' color='primary' variant='outlined' />
                  <Chip label='Next.js' size='small' color='primary' variant='outlined' />
                  <Chip label='TypeScript' size='small' color='primary' variant='outlined' />
                  <Chip label='MUI' size='small' color='primary' variant='outlined' />
                  <Chip label='LocalStorage' size='small' color='primary' variant='outlined' />
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='subtitle1' sx={{ mb: 1, fontWeight: 'bold' }}>
                  Analisis
                </Typography>
                <Stack direction='row' spacing={1} sx={{ rowGap: 1, columnGap: 1, flexWrap: 'wrap' }}>
                  <Chip label='pdfjs-dist' size='small' color='secondary' variant='outlined' />
                  <Chip label='Groq API' size='small' color='secondary' variant='outlined' />
                  <Chip label='Llama 3' size='small' color='secondary' variant='outlined' />
                  <Chip label='LLM Semantic Analysis' size='small' color='secondary' variant='outlined' />
                </Stack>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Stack spacing={2}>
              <Alert severity='info'>Solo funciona con PDF digital (no escaneado).</Alert>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'center' }}>
                <Button variant='outlined' component='label' startIcon={<Icon icon='mdi:file-pdf-box' />}>
                  Seleccionar PDF
                  <input type='file' hidden accept='application/pdf' onChange={handleFileChange} />
                </Button>
                <Typography variant='body2' color='text.secondary'>
                  {file ? file.name : 'Ningun archivo seleccionado'}
                </Typography>
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  variant='contained'
                  onClick={handleAnalyze}
                  disabled={!file || loading}
                  startIcon={<Icon icon='mdi:magnify' />}
                >
                  {loading ? 'Analizando...' : 'Analizar CV'}
                </Button>
                {result && (
                  <Button variant='text' color='inherit' onClick={handleClear} startIcon={<Icon icon='mdi:delete' />}>
                    Limpiar analisis
                  </Button>
                )}
              </Stack>
              {loading && <LinearProgress />}
              {error && (
                <Alert severity='error' onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}
            </Stack>
          </CardContent>
        </Card>

        {result && (
          <Card>
            <CardContent>
              <Stack spacing={3}>
                <Box>
                  <Typography variant='h5' sx={{ fontWeight: 'bold' }} gutterBottom>
                    Reporte del Análisis
                  </Typography>
                  <Box
                    sx={{
                      '& p': { mb: 2, lineHeight: 1.8 },
                      '& ul': { mb: 2, pl: 3 },
                      '& li': { mb: 1, lineHeight: 1.6 },
                      '& h3': { mt: 3, mb: 2, fontWeight: 'bold', color: 'primary.main' },
                      '& strong': { color: 'text.primary' }
                    }}
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {result.analysis}
                    </ReactMarkdown>
                  </Box>
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 3, display: 'block' }}>
                    Archivo: {result.fileName} • Palabras leídas: {result.wordCount}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Container>
    </Box>
  )
}

export default CVAnalyzerView
