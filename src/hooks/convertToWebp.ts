import { writeFile } from 'fs/promises'
import { type CollectionBeforeOperationHook, FileUploadError } from 'payload'
import sharp from 'sharp'

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

const MAX_WIDTH = 1920
// The most WebP can hold on a side, which only very tall screenshots reach
const MAX_HEIGHT = 16383

type CropEdits = {
  crop?: { x: number; y: number }
  heightInPixels?: number
  widthInPixels?: number
}

/*
 * Turns an uploaded picture into WebP, at most 1920px wide, before Payload reads it, so the stored
 * original, any crop of it and its sizes all start from the small file. Payload's own
 * `formatOptions` and `resizeOptions` don't cover the original when it is cropped in the admin.
 */
export const convertToWebp: CollectionBeforeOperationHook = async ({
  args,
  operation,
  overrideAccess,
  req,
}) => {
  // After sending a file to the bucket, the storage plugin saves the document a second time with
  // the crop still on the request. Payload would fetch the new file and crop it again, or fail.
  if (operation === 'update' && req.context?.skipCloudStorage) {
    delete req.query?.uploadEdits
    return args
  }

  const { file } = req
  if (!file || (operation !== 'create' && operation !== 'update')) return args
  if (!IMAGE_TYPES.includes(file.mimetype)) return args
  // This runs before Payload checks access: don't decode pictures for a visitor it will turn away
  if (!req.user && !overrideAccess) return args

  const input = file.tempFilePath || file.data

  // Returns nothing when the file can be kept as it is
  const encode = async () => {
    const meta = await sharp(input, { animated: true }).metadata()
    const orientation = meta.orientation ?? 1
    const frameHeight = meta.pageHeight ?? meta.height
    // Orientations 5 to 8 are stored on their side
    const shownWidth = orientation >= 5 ? frameHeight : meta.width
    const shownHeight = orientation >= 5 ? meta.width : frameHeight

    // Encoding a WebP again only loses quality
    if (file.mimetype === 'image/webp' && orientation === 1 && shownWidth <= MAX_WIDTH) return

    const image = sharp(input, { animated: true })
    // Animations can't be turned, and don't carry an orientation
    if ((meta.pages ?? 1) === 1) image.rotate()

    const output = await image
      .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: 'inside', withoutEnlargement: true })
      .webp()
      .toBuffer({ resolveWithObject: true })

    return { ...output, shownWidth, shownHeight }
  }

  const encoded = await encode().catch((err: unknown) => {
    req.payload.logger.error({ err, msg: `Could not read the image ${file.name}` })
    throw new FileUploadError(req.t)
  })
  if (!encoded) return args

  const { data, info, shownWidth, shownHeight } = encoded

  if (file.tempFilePath) await writeFile(file.tempFilePath, data)

  req.file = {
    ...file,
    data,
    mimetype: 'image/webp',
    name: `${file.name.replace(/\.[^.]*$/, '')}.webp`,
    size: info.size,
  }

  // A crop drawn in the admin is measured in the pixels of the file as it was picked
  const edits = req.query?.uploadEdits as CropEdits | undefined
  const height = info.pageHeight ?? info.height

  if (edits?.crop && edits.widthInPixels && edits.heightInPixels && info.width < shownWidth) {
    const ratios = { x: info.width / shownWidth, y: height / shownHeight }
    const left = Math.floor((Number(edits.crop.x) / 100) * info.width)
    const top = Math.floor((Number(edits.crop.y) / 100) * height)
    const scale = (pixels: number, ratio: number, room: number) =>
      Math.max(1, Math.min(Math.round(Number(pixels) * ratio), room))

    edits.widthInPixels = scale(edits.widthInPixels, ratios.x, info.width - left)
    edits.heightInPixels = scale(edits.heightInPixels, ratios.y, height - top)
  }

  return args
}
