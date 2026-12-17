// materialsService.ts - Servicio para gestión de materiales del curso
import { mongo } from '../lib/mongo';

export interface CourseMaterial {
  id: string;
  course_id: string;
  titulo: string;
  descripcion?: string;
  tipo: 'pdf' | 'video' | 'articulo' | 'enlace' | 'archivo';
  archivo_url?: string;
  enlace_externo?: string;
  contenido_html?: string;
  tamaño_bytes?: number;
  orden: number;
  publicado: boolean;
  descargas: number;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface CreateMaterialInput {
  course_id: string;
  titulo: string;
  descripcion?: string;
  tipo: 'pdf' | 'video' | 'articulo' | 'enlace' | 'archivo';
  archivo?: File;
  enlace_externo?: string;
  contenido_html?: string;
  orden?: number;
  publicado?: boolean;
}

export interface UpdateMaterialInput {
  titulo?: string;
  descripcion?: string;
  publicado?: boolean;
  orden?: number;
  enlace_externo?: string;
  contenido_html?: string;
}

class MaterialsService {
  /**
   * Obtener materiales de un curso
   */
  async getMaterialsByCourse(courseId: string): Promise<CourseMaterial[]> {
    try {
      const { data, error } = await mongo
        .from('course_materials')
        .select('*')
        .eq('course_id', courseId)
        .order('orden', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching course materials:', error);
      throw error;
    }
  }

  /**
   * Crear material (con upload a Storage si es archivo)
   */
  async createMaterial(input: CreateMaterialInput): Promise<CourseMaterial> {
    try {
      let archivo_url: string | undefined;
      let tamaño_bytes: number | undefined;

      // Si es archivo físico, subirlo a Mongo Storage
      if (input.archivo && ['pdf', 'video', 'archivo'].includes(input.tipo)) {
        const uploadResult = await this.uploadFile(input.archivo, input.course_id);
        archivo_url = uploadResult.url;
        tamaño_bytes = input.archivo.size;
      }

      const materialData = {
        course_id: input.course_id,
        titulo: input.titulo,
        descripcion: input.descripcion,
        tipo: input.tipo,
        archivo_url,
        enlace_externo: input.enlace_externo,
        contenido_html: input.contenido_html,
        tamaño_bytes,
        orden: input.orden ?? 0,
        publicado: input.publicado ?? true,
      };

      const { data, error } = await mongo
        .from('course_materials')
        .insert(materialData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating material:', error);
      throw error;
    }
  }

  /**
   * Actualizar material
   */
  async updateMaterial(
    materialId: string,
    updates: UpdateMaterialInput
  ): Promise<CourseMaterial> {
    try {
      const { data, error } = await mongo
        .from('course_materials')
        .update(updates)
        .eq('id', materialId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating material:', error);
      throw error;
    }
  }

  /**
   * Eliminar material
   */
  async deleteMaterial(materialId: string): Promise<void> {
    try {
      // Obtener material para eliminar archivo de storage
      const { data: material } = await mongo
        .from('course_materials')
        .select('archivo_url')
        .eq('id', materialId)
        .single();

      if (material?.archivo_url) {
        const path = this.extractPathFromUrl(material.archivo_url);
        if (path) {
          await mongo.storage.from('course-materials').remove([path]);
        }
      }

      const { error } = await mongo
        .from('course_materials')
        .delete()
        .eq('id', materialId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting material:', error);
      throw error;
    }
  }

  /**
   * Subir archivo a Mongo Storage
   */
  private async uploadFile(
    file: File,
    courseId: string
  ): Promise<{ url: string; path: string }> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${courseId}/${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { data, error } = await mongo.storage
        .from('course-materials')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) throw error;

      const { data: urlData } = mongo.storage
        .from('course-materials')
        .getPublicUrl(data.path);

      return {
        url: urlData.publicUrl,
        path: data.path,
      };
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }

  /**
   * Incrementar contador de descargas
   */
  async incrementDownloadCount(materialId: string): Promise<void> {
    try {
      const { error } = await mongo.rpc('increment_material_downloads', {
        material_id: materialId,
      });

      if (error) throw error;
    } catch (error) {
      console.error('Error incrementing download count:', error);
      // No lanzar error, es solo estadística
    }
  }

  /**
   * Reordenar materiales
   */
  async reorderMaterials(materialIds: string[]): Promise<void> {
    try {
      const updates = materialIds.map((id, index) => ({
        id,
        orden: index,
      }));

      for (const update of updates) {
        await mongo
          .from('course_materials')
          .update({ orden: update.orden })
          .eq('id', update.id);
      }
    } catch (error) {
      console.error('Error reordering materials:', error);
      throw error;
    }
  }

  /**
   * Obtener URL de descarga con signed URL (para archivos privados)
   */
  async getDownloadUrl(
    materialId: string,
    expiresIn: number = 3600
  ): Promise<string> {
    try {
      const { data: material } = await mongo
        .from('course_materials')
        .select('archivo_url')
        .eq('id', materialId)
        .single();

      if (!material?.archivo_url) {
        throw new Error('Material no tiene archivo');
      }

      const path = this.extractPathFromUrl(material.archivo_url);
      if (!path) {
        return material.archivo_url; // Es enlace externo
      }

      const { data, error } = await mongo.storage
        .from('course-materials')
        .createSignedUrl(path, expiresIn);

      if (error) throw error;
      return data.signedUrl;
    } catch (error) {
      console.error('Error getting download URL:', error);
      throw error;
    }
  }

  /**
   * Extraer path de una URL de Mongo Storage
   */
  private extractPathFromUrl(url: string): string | null {
    try {
      const match = url.match(/course-materials\/(.+)$/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }

  /**
   * Validar tamaño de archivo
   */
  validateFileSize(file: File, maxSizeMB: number = 100): boolean {
    const maxBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxBytes;
  }

  /**
   * Validar tipo de archivo
   */
  validateFileType(file: File, allowedTypes: string[]): boolean {
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    return fileExt ? allowedTypes.includes(fileExt) : false;
  }

  /**
   * Formatear tamaño de archivo
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}

export const materialsService = new MaterialsService();
