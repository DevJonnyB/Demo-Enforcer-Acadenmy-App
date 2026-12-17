import { z } from 'zod'
import { mongo } from '@/shared/services/mongoClient'
// Using untyped calls here to keep compilation error-free while stubbing
import { mockPdfUrl } from '@/shared/utils/mocks'

// Zod schema for DC3 input validation
export const dc3Schema = z.object({
  enrollmentId: z.string().uuid(),
  studentId: z.string().uuid(),
  courseId: z.string().uuid(),
  sessionId: z.string().uuid(),
  issueDate: z.date(),
  companyId: z.string().uuid(),
  instructorId: z.string().uuid(),
})

export type DC3Input = z.infer<typeof dc3Schema>

// Service for DC3 certificate operations
export class DC3Service {
  // Issue a new DC3 certificate
  static async issueDC3(input: DC3Input) {
    try {
      // 1. Validate input
      const validatedData = dc3Schema.parse(input)

      // 2. Get next folio number
      const { data: folio, error: folioError } = await (mongo as any)
        .rpc('next_folio', { prefix: 'DC3' })
        .single()

      if (folioError) throw new Error('Error generating folio number')

      // 3. Create certificate record
      const { data: certificate, error: certError } = await (mongo as any)
        .from('certificates_dc3')
        .insert({
          enrollment_id: validatedData.enrollmentId,
          folio: folio as string,
          issue_date: validatedData.issueDate.toISOString(),
          status: 'pending',
          pdf_url: mockPdfUrl, // TODO: Implement actual PDF generation
        })
        .select()
        .single()

      if (certError) throw new Error('Error creating certificate')

      // 4. Log audit
      await (mongo as any).rpc('log_audit', {
        action: 'create',
        entity: 'certificates_dc3',
        entity_id: certificate.id,
        diff: {
          folio: folio as string,
          status: 'pending',
        },
      })

      return {
        success: true,
        data: certificate,
      }
    } catch (error) {
      console.error('Error in issueDC3:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  // Validate and update certificate status
  static async validateDC3(certificateId: string) {
    try {
      const { data: certificate, error } = await (mongo as any)
        .from('certificates_dc3')
        .update({ status: 'validated' })
        .eq('id', certificateId)
        .select()
        .single()

      if (error) throw new Error('Error validating certificate')

      await (mongo as any).rpc('log_audit', {
        action: 'update',
        entity: 'certificates_dc3',
        entity_id: certificateId,
        diff: { status: 'validated' },
      })

      return {
        success: true,
        data: certificate,
      }
    } catch (error) {
      console.error('Error in validateDC3:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  // Get certificate by ID
  static async getDC3(certificateId: string) {
    const { data, error } = await mongo
      .from('certificates_dc3')
      .select(`
        *,
        enrollment:enrollments (
          student:students (
            user:users (
              first_name,
              last_name,
              email
            )
          ),
          session:sessions (
            course:courses (
              title,
              duration_hours
            ),
            instructor:instructors (
              user:users (
                first_name,
                last_name
              )
            )
          )
        )
      `)
      .eq('id', certificateId)
      .single()

    if (error) throw new Error('Error fetching certificate')

    return data
  }
}

// React Query hooks
export const useDC3Mutation = () => {
  return {
    issueDC3: DC3Service.issueDC3,
    validateDC3: DC3Service.validateDC3,
  }
}

export const useDC3Query = (_certificateId: string) => {
  // TODO: Implement with React Query
  return {
    data: null,
    isLoading: false,
    error: null,
  }
}