import fs from "fs/promises";
import path from "path";

export const deletePhotos = async (filePaths: string[]): Promise<void> => {
  const tasks = filePaths.map(async (filePath) => {
    const resolved = path.resolve(filePath);
    try {
      await fs.unlink(resolved);
    } catch (error) {
      const err = error as NodeJS.ErrnoException;
      if (err.code !== "ENOENT") {
        throw err;
      }
    }
  });

  await Promise.all(tasks);
};
