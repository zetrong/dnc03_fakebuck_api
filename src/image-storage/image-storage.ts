/** An image to store. Callers validate its type before handing it over. */
export interface ImageFile {
  buffer: Buffer;
  mimeType: string;
}

export interface StoredImage {
  /** Public https URL. It changes on every upload, even to the same id. */
  url: string;
}

/**
 * Stores images under an id the caller picks. Uploading to an id that
 * already holds an image replaces it.
 */
export abstract class ImageStorage {
  /** Throws ImageUploadFailedError when the storage fails or can't be reached. */
  abstract upload(file: ImageFile, publicId: string): Promise<StoredImage>;
}
