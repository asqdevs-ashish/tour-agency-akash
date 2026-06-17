import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { cloudinary } from "@/lib/cloudinary"

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/ogg"]
const MAX_SIZE_MB = parseInt(process.env.MAX_UPLOAD_SIZE_MB || "10")
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024

export async function POST(request: NextRequest): Promise<NextResponse> {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Check file size
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({
        error: `File is too large. Maximum size is ${MAX_SIZE_MB}MB.`,
      }, { status: 400 })
    }

    // Validate file type
    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type)
    const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type)

    if (!isImage && !isVideo) {
      return NextResponse.json({
        error: "Invalid file type. Allowed: JPEG, PNG, WebP, GIF, MP4, WebM, OGG",
      }, { status: 400 })
    }

    // Check if Cloudinary credentials are configured
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return NextResponse.json({
        error: "Cloudinary not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your .env file.",
      }, { status: 500 })
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Upload to Cloudinary with automatic optimization
    return new Promise<NextResponse>((resolve) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: isImage ? "indiatours/images" : "indiatours/videos",
          resource_type: isVideo ? "video" : "image",
          // Auto-quality and format optimization
          quality: "auto",
          fetch_format: "auto",
          // Image-specific transformations
          ...(isImage && {
            transformation: [
              { width: 1920, height: 1080, crop: "limit" },
              { quality: "auto:best" },
            ],
          }),
          // Video-specific transformations
          ...(isVideo && {
            eager: [
              { width: 1280, height: 720, crop: "limit", quality: "auto" },
            ],
            eager_async: true,
          }),
        },
        (error, result) => {
          if (error) {
            console.error("Cloudinary upload error:", error)
            resolve(
              NextResponse.json({ error: "Upload to Cloudinary failed" }, { status: 500 })
            )
            return
          }

          if (!result) {
            resolve(
              NextResponse.json({ error: "Upload failed - no result from Cloudinary" }, { status: 500 })
            )
            return
          }

          resolve(
            NextResponse.json({
              success: true,
              url: result.secure_url,
              publicId: result.public_id,
              filename: file.name,
              size: file.size,
              type: file.type,
              fileType: isImage ? "image" : "video",
              format: result.format,
              originalSize: result.bytes,
            })
          )
        }
      )

      // Write buffer directly to Cloudinary upload stream
      uploadStream.end(buffer)
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
