
import { useEffect, useRef, useState } from 'react'
import { removeBackground } from '@imgly/background-removal'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB

const ALLOWED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
]

function App() {
  const [image, setImage] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [comparePosition, setComparePosition] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const [processingMessage, setProcessingMessage] = useState('')

  const imageUrlRef = useRef(null)
  const resultUrlRef = useRef(null)
  const fileInputRef = useRef(null)
  const loadingRef = useRef(false)

  // Clean up temporary image URLs when component unmounts
  useEffect(() => {
    return () => {
      if (imageUrlRef.current) {
        URL.revokeObjectURL(imageUrlRef.current)
      }

      if (resultUrlRef.current) {
        URL.revokeObjectURL(resultUrlRef.current)
      }
    }
  }, [])

  // Process uploaded image
  const processImage = async (file) => {
    if (!file || loadingRef.current) return

    setError('')

    // Validate image format
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Unsupported file format. Please upload a PNG, JPG, or WEBP image.')
      return
    }

    // Validate image size
    if (file.size > MAX_FILE_SIZE) {
      setError('Image is too large. Please upload an image smaller than 10 MB.')
      return
    }

    if (file.size === 0) {
      setError('This image appears to be empty. Please choose another file.')
      return
    }

    // Clean up previous image URLs
    if (imageUrlRef.current) {
      URL.revokeObjectURL(imageUrlRef.current)
    }

    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current)
    }

    const imageUrl = URL.createObjectURL(file)
    imageUrlRef.current = imageUrl

    setImage(imageUrl)
    setResult(null)
    setComparePosition(50)
    setLoading(true)
    loadingRef.current = true
    setProcessingMessage('Preparing your image...')

    try {
      setProcessingMessage('AI is removing your background...')

      const blob = await removeBackground(file)

      const resultUrl = URL.createObjectURL(blob)
      resultUrlRef.current = resultUrl

      setResult(resultUrl)
      setProcessingMessage('')
    } catch (err) {
      console.error('Background removal error:', err)

      setError(
        'Background removal failed. Please check your connection and try another image.'
      )

      setProcessingMessage('')
    } finally {
      setLoading(false)
      loadingRef.current = false
    }
  }

  // Handle file picker
  const handleImageUpload = (event) => {
    const file = event.target.files[0]

    processImage(file)

    // Allow selecting the same image again
    event.target.value = ''
  }

  // Handle drag over
  const handleDragOver = (event) => {
    event.preventDefault()
    if (!loading) setIsDragging(true)
  }

  // Handle drag leave
  const handleDragLeave = (event) => {
    event.preventDefault()

    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false)
    }
  }

  // Handle dropped image
  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)

    if (loadingRef.current) return

    const file = event.dataTransfer.files[0]

    if (!file) {
      setError('Please drop an image file.')
      return
    }

    processImage(file)
  }

  // Reset application
  const handleReset = () => {
    if (loadingRef.current) return

    if (imageUrlRef.current) {
      URL.revokeObjectURL(imageUrlRef.current)
      imageUrlRef.current = null
    }

    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current)
      resultUrlRef.current = null
    }

    setImage(null)
    setResult(null)
    setError('')
    setLoading(false)
    setComparePosition(50)
    setIsDragging(false)
    setProcessingMessage('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Navigation */}
      <nav className="border-b bg-white px-4 py-4 sm:px-6 sm:py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Clear<span className="text-violet-600">BG.</span>
          </h1>

          <span className="text-right text-xs text-slate-500 sm:text-sm">
            Free Background Remover
          </span>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 sm:py-16">

        {/* Hero section */}
        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-violet-600 sm:text-sm">
          Simple. Fast. Clean.
        </p>

        <h2 className="text-3xl font-bold leading-tight sm:text-4xl md:text-6xl">
          Remove image backgrounds
          <span className="block text-violet-600">
            in seconds.
          </span>
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">
          Upload an image and get a clean result with a transparent background.
          No complicated editing required.
        </p>

        {/* Main upload container */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`mx-auto mt-10 max-w-3xl rounded-2xl border-2 border-dashed p-5 shadow-sm transition-all sm:mt-12 sm:rounded-3xl sm:p-10 md:p-14 ${
            isDragging
              ? 'scale-[1.01] border-violet-600 bg-violet-100'
              : 'border-violet-300 bg-white'
          }`}
        >

          {!image ? (

            /* Upload section */
            <div>
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-3xl sm:h-16 sm:w-16">
                ↑
              </div>

              <h3 className="text-lg font-semibold sm:text-xl">
                {isDragging ? 'Drop your image here' : 'Upload your image'}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Drag and drop an image here, or choose a file.
              </p>

              <p className="mt-2 text-xs text-slate-400">
                JPG, PNG or WEBP · Maximum size: 10 MB
              </p>

              <label className="mt-7 inline-block cursor-pointer rounded-xl bg-violet-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 sm:px-8 sm:text-base">
                Choose an image

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              {error && (
                <p
                  role="alert"
                  className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}
            </div>

          ) : (

            /* Preview section */
            <div>

              <h3 className="mb-5 text-lg font-semibold sm:text-xl">
                {result ? 'Before & After Comparison' : 'Your Image'}
              </h3>

              {/* Comparison slider */}
              {result ? (

                <>
                  <div className="relative mx-auto aspect-[4/3] max-w-2xl overflow-hidden rounded-xl bg-[linear-gradient(45deg,#e5e7eb_25%,transparent_25%),linear-gradient(-45deg,#e5e7eb_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e5e7eb_75%),linear-gradient(-45deg,transparent_75%,#e5e7eb_75%)] bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0] sm:rounded-2xl">

                    {/* Background removed image */}
                    <img
                      src={result}
                      alt="Background removed"
                      className="absolute inset-0 h-full w-full object-contain"
                    />

                    {/* Original image */}
                    <img
                      src={image}
                      alt="Original uploaded image"
                      className="absolute inset-0 h-full w-full object-contain"
                      style={{
                        clipPath: `inset(0 ${100 - comparePosition}% 0 0)`,
                      }}
                    />

                    {/* Comparison divider */}
                    <div
                      className="pointer-events-none absolute bottom-0 top-0 w-1 bg-violet-600"
                      style={{ left: `${comparePosition}%` }}
                    >
                      <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-violet-600 text-sm text-white shadow-lg sm:h-10 sm:w-10">
                        ↔
                      </div>
                    </div>

                    {/* Labels */}
                    <span className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-1 text-[10px] font-semibold text-white sm:left-3 sm:top-3 sm:px-3 sm:text-xs">
                      Before
                    </span>

                    <span className="absolute right-2 top-2 rounded-md bg-violet-600 px-2 py-1 text-[10px] font-semibold text-white sm:right-3 sm:top-3 sm:px-3 sm:text-xs">
                      After
                    </span>

                    {/* Slider control */}
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={comparePosition}
                      onChange={(event) =>
                        setComparePosition(Number(event.target.value))
                      }
                      className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
                      aria-label="Compare original and background-removed image"
                    />
                  </div>

                  <p className="mt-3 text-xs text-slate-500 sm:text-sm">
                    Drag the slider left or right to compare your image.
                  </p>
                </>

              ) : (

                /* Processing preview */
                <div className="rounded-xl bg-slate-100 p-3 sm:p-5">

                  <img
                    src={image}
                    alt="Original uploaded image"
                    className="mx-auto max-h-72 max-w-full rounded-lg object-contain sm:max-h-96"
                  />

                  {loading && (
                    <div
                      className="mt-6 rounded-xl bg-white p-5 sm:p-6"
                      role="status"
                      aria-live="polite"
                    >
                      <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600"></div>

                      <p className="font-semibold text-violet-700">
                        {processingMessage}
                      </p>

                      <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                        Please wait while ClearBG processes your image.
                        The first run may take a little longer.
                      </p>

                      {/* Indeterminate progress bar */}
                      <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-violet-100">
                        <div className="h-full w-1/3 animate-pulse rounded-full bg-violet-600"></div>
                      </div>

                      <p className="mt-3 text-xs text-slate-400">
                        Please keep this page open.
                      </p>
                    </div>
                  )}

                </div>
              )}

              {/* Error message */}
              {error && (
                <p
                  role="alert"
                  className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              {/* Download button */}
              {result && (
                <a
                  href={result}
                  download="clearbg-result.png"
                  className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-violet-600 px-8 py-3 font-semibold text-white transition hover:bg-violet-700 sm:w-auto"
                >
                  Download Image
                </a>
              )}

              {/* Reset button */}
              <div>
                <button
                  onClick={handleReset}
                  disabled={loading}
                  className="mt-6 text-sm font-semibold text-violet-600 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Choose another image
                </button>
              </div>

            </div>
          )}

        </div>

        <p className="mx-auto mt-6 max-w-md text-xs leading-relaxed text-slate-400">
          Upload an image, remove its background, and download your result.
          Simple background removal, right in your browser.
        </p>

      </main>

      {/* Footer */}
      <footer className="border-t bg-white px-4 py-6 text-center">
        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} ClearBG. All rights reserved.
        </p>
      </footer>

    </div>
  )
}

export default App
