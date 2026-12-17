import { FC, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { z } from 'zod'
import { Input } from '../../../shared/ui/Input'
import { mongo } from '../../../lib/mongo'
import { coursesData } from '../../../data/coursesData'
import { instructorsData } from '../../../data/instructorsData'
import { issueDC3, type DC3Data } from '../../../services/certificatesService'

const dc3FormSchema = z.object({
  studentName: z.string().min(1, 'Nombre del estudiante es requerido'),
  studentCURP: z.string().min(18, 'CURP debe tener 18 caracteres').max(18),
  courseId: z.string().min(1, 'Debe seleccionar un curso'),
  courseName: z.string().min(1, 'Nombre del curso es requerido'),
  courseDuration: z.string().min(1, 'Duración del curso es requerida'),
  instructorId: z.string().min(1, 'Debe seleccionar un instructor'),
  instructorName: z.string().min(1, 'Nombre del instructor es requerido'),
  companyName: z.string().min(1, 'Nombre de la empresa es requerido'),
  companyRFC: z.string().min(12, 'RFC de la empresa es requerido'),
  issueDate: z.string().min(1, 'Fecha de emisión es requerida'),
  startDate: z.string().min(1, 'Fecha de inicio es requerida'),
  endDate: z.string().min(1, 'Fecha de término es requerida'),
})

interface Student {
  id: string;
  nombre: string;
  email: string;
  curp?: string;
}

interface Company {
  id: string;
  nombre: string;
  rfc: string;
}


interface DC3FormProps {
  onSuccess?: (data: any) => void
  onError?: (error: string) => void
}

export const DC3Form: FC<DC3FormProps> = ({ onSuccess, onError }) => {
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  // Estado para datos de formulario
  const [students, setStudents] = useState<Student[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [selectedInstructor, setSelectedInstructor] = useState('')
  const [selectedStudent, setSelectedStudent] = useState('')
  const [selectedCompany, setSelectedCompany] = useState('')

  // Cargar estudiantes y empresas desde Mongo
  useEffect(() => {
    const loadData = async () => {
      try {
        // Cargar estudiantes
        const { data: studentsData } = await mongo
          .from('users')
          .select('id, nombre, email, curp')
          .eq('rol', 'student')
          .limit(100)
        
        if (studentsData) {
          setStudents(studentsData.map(s => ({
            id: s.id,
            nombre: s.nombre || s.email,
            email: s.email,
            curp: s.curp
          })))
        }

        // Cargar empresas (mock por ahora)
        setCompanies([
          { id: '1', nombre: 'Pemex Exploración y Producción', rfc: 'PEP850101ABC' },
          { id: '2', nombre: 'Baker Hughes México', rfc: 'BHM900615XYZ' },
          { id: '3', nombre: 'Schlumberger de México', rfc: 'SDM880420DEF' },
          { id: '4', nombre: 'Halliburton Latin America', rfc: 'HLA920315GHI' },
          { id: '5', nombre: 'Weatherford México', rfc: 'WMX850920JKL' },
        ])
      } catch (error) {
        console.error('Error loading data:', error)
      }
    }
    
    loadData()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})

    const formData = new FormData(e.target as HTMLFormElement)
    const data = Object.fromEntries(formData.entries())
    
    try {
      // Parse and validate form data
      const validatedData = dc3FormSchema.parse({
        ...data,
      })

      // Preparar datos para emitir DC-3
      const dc3Data: DC3Data = {
        student_id: data.studentId as string,
        student_name: validatedData.studentName,
        student_curp: validatedData.studentCURP,
        course_id: data.courseId as string,
        course_name: validatedData.courseName,
        course_duration: validatedData.courseDuration,
        instructor_id: data.instructorId as string,
        instructor_name: validatedData.instructorName,
        company_id: data.companyId as string || undefined,
        company_name: validatedData.companyName,
        company_rfc: validatedData.companyRFC,
        start_date: validatedData.startDate,
        end_date: validatedData.endDate,
        issue_date: validatedData.issueDate,
      }

      // Emitir DC-3 usando el servicio real
      const { data: certificate, error } = await issueDC3(dc3Data)

      if (error) {
        onError?.(error)
        return
      }

      if (!certificate) {
        onError?.('No se pudo generar el certificado')
        return
      }

      console.log('DC-3 generado exitosamente:', certificate)
      
      if (onSuccess) {
        onSuccess(certificate)
      }
      
      // Limpiar formulario
      (e.target as HTMLFormElement).reset()
      setSelectedCourse('')
      setSelectedInstructor('')
      setSelectedStudent('')
      setSelectedCompany('')
      
    } catch (err) {
      if (err instanceof z.ZodError) {
        const flattened = err.flatten().fieldErrors
        const fieldErrors: Record<string, string> = {}
        Object.entries(flattened).forEach(([key, msgs]) => {
          if (Array.isArray(msgs) && msgs.length > 0) {
            fieldErrors[key] = msgs[0]!
          }
        })
        setErrors(fieldErrors)
      } else {
        onError?.('Error inesperado al procesar el formulario')
      }
    } finally {
      setIsLoading(false)
    }
  }

  // Auto-completar datos al seleccionar curso
  const handleCourseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const courseId = e.target.value
    setSelectedCourse(courseId)
    
    const course = coursesData.find(c => c.id.toString() === courseId)
    if (course) {
      const courseNameInput = document.getElementById('courseName') as HTMLInputElement
      const courseDurationInput = document.getElementById('courseDuration') as HTMLInputElement
      if (courseNameInput) courseNameInput.value = course.title
      if (courseDurationInput) courseDurationInput.value = course.duration || '40 horas'
    }
  }

  // Auto-completar datos al seleccionar instructor
  const handleInstructorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const instructorId = e.target.value
    setSelectedInstructor(instructorId)
    
    const instructor = instructorsData.find(i => i.id.toString() === instructorId)
    if (instructor) {
      const instructorNameInput = document.getElementById('instructorName') as HTMLInputElement
      if (instructorNameInput) instructorNameInput.value = instructor.name
    }
  }

  // Auto-completar datos al seleccionar estudiante
  const handleStudentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const studentId = e.target.value
    setSelectedStudent(studentId)
    
    const student = students.find(s => s.id === studentId)
    if (student) {
      const studentNameInput = document.getElementById('studentName') as HTMLInputElement
      const studentCURPInput = document.getElementById('studentCURP') as HTMLInputElement
      if (studentNameInput) studentNameInput.value = student.nombre
      if (studentCURPInput) studentCURPInput.value = student.curp || ''
    }
  }

  // Auto-completar datos al seleccionar empresa
  const handleCompanyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const companyId = e.target.value
    setSelectedCompany(companyId)
    
    const company = companies.find(c => c.id === companyId)
    if (company) {
      const companyNameInput = document.getElementById('companyName') as HTMLInputElement
      const companyRFCInput = document.getElementById('companyRFC') as HTMLInputElement
      if (companyNameInput) companyNameInput.value = company.nombre
      if (companyRFCInput) companyRFCInput.value = company.rfc
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      onSubmit={handleSubmit}
      className="space-y-8 max-w-5xl mx-auto p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700"
    >
      <header className="mb-6 border-b border-gray-200 dark:border-gray-700 pb-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <svg className="w-8 h-8 text-[#E05A2A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Generar Constancia DC-3
        </h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Complete los datos para generar una constancia de competencias laborales DC-3 conforme a la STPS
        </p>
      </header>

      {/* SECCIÓN 1: Datos del Trabajador */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-l-4 border-[#E05A2A] pl-3">
          1. Datos del Trabajador
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Seleccionar Estudiante *
            </label>
            <select
              value={selectedStudent}
              onChange={handleStudentChange}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
              required
            >
              <option value="">-- Seleccione un estudiante --</option>
              {students.map(student => (
                <option key={student.id} value={student.id}>
                  {student.nombre} - {student.email}
                </option>
              ))}
            </select>
            {errors.studentName && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.studentName}</p>
            )}
          </div>

          <Input
            id="studentName"
            name="studentName"
            label="Nombre Completo del Trabajador *"
            placeholder="Nombre completo"
            error={errors.studentName}
            required
          />

          <Input
            id="studentCURP"
            name="studentCURP"
            label="CURP *"
            placeholder="AAAA######HHHMMM##"
            maxLength={18}
            error={errors.studentCURP}
            required
          />
        </div>
      </div>

      {/* SECCIÓN 2: Datos del Curso */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-l-4 border-[#FFD700] pl-3">
          2. Datos del Curso de Capacitación
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Seleccionar Curso *
            </label>
            <select
              value={selectedCourse}
              onChange={handleCourseChange}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#FFD700] focus:border-transparent transition"
              required
            >
              <option value="">-- Seleccione un curso --</option>
              {coursesData.map(course => (
                <option key={course.id} value={course.id}>
                  {course.title} - {course.category} ({course.duration})
                </option>
              ))}
            </select>
            {errors.courseId && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.courseId}</p>
            )}
          </div>

          <Input
            id="courseId"
            name="courseId"
            type="hidden"
            value={selectedCourse}
          />

          <Input
            id="courseName"
            name="courseName"
            label="Nombre del Curso *"
            placeholder="Nombre completo del curso"
            error={errors.courseName}
            required
          />

          <Input
            id="courseDuration"
            name="courseDuration"
            label="Duración del Curso *"
            placeholder="Ej: 40 horas"
            error={errors.courseDuration}
            required
          />
        </div>
      </div>

      {/* SECCIÓN 3: Datos del Instructor */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-l-4 border-green-500 pl-3">
          3. Datos del Instructor
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Seleccionar Instructor *
            </label>
            <select
              value={selectedInstructor}
              onChange={handleInstructorChange}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
              required
            >
              <option value="">-- Seleccione un instructor --</option>
              {instructorsData.map(instructor => (
                <option key={instructor.id} value={instructor.id}>
                  {instructor.name}
                </option>
              ))}
            </select>
            {errors.instructorId && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.instructorId}</p>
            )}
          </div>

          <Input
            id="instructorId"
            name="instructorId"
            type="hidden"
            value={selectedInstructor}
          />

          <Input
            id="instructorName"
            name="instructorName"
            label="Nombre Completo del Instructor *"
            placeholder="Nombre del instructor"
            error={errors.instructorName}
            required
            className="md:col-span-2"
          />
        </div>
      </div>

      {/* SECCIÓN 4: Datos de la Empresa */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-l-4 border-blue-500 pl-3">
          4. Datos de la Empresa
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Seleccionar Empresa *
            </label>
            <select
              value={selectedCompany}
              onChange={handleCompanyChange}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              required
            >
              <option value="">-- Seleccione una empresa --</option>
              {companies.map(company => (
                <option key={company.id} value={company.id}>
                  {company.nombre} - RFC: {company.rfc}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="companyName"
            name="companyName"
            label="Nombre o Razón Social *"
            placeholder="Nombre de la empresa"
            error={errors.companyName}
            required
          />

          <Input
            id="companyRFC"
            name="companyRFC"
            label="RFC de la Empresa *"
            placeholder="AAA######XXX"
            error={errors.companyRFC}
            required
          />
        </div>
      </div>

      {/* SECCIÓN 5: Fechas */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-l-4 border-purple-500 pl-3">
          5. Fechas de Capacitación
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl">
          <Input
            id="startDate"
            name="startDate"
            type="date"
            label="Fecha de Inicio *"
            error={errors.startDate}
            required
          />

          <Input
            id="endDate"
            name="endDate"
            type="date"
            label="Fecha de Término *"
            error={errors.endDate}
            required
          />

          <Input
            id="issueDate"
            name="issueDate"
            type="date"
            label="Fecha de Emisión *"
            error={errors.issueDate}
            required
            defaultValue={new Date().toISOString().split('T')[0]}
          />
        </div>
      </div>

      <div className="flex justify-end space-x-4 pt-8 border-t border-gray-200 dark:border-gray-700">
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="px-8 py-3 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition disabled:opacity-50"
          disabled={isLoading}
          onClick={() => window.history.back()}
        >
          Cancelar
        </motion.button>
        
        <motion.button
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="px-8 py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Generando...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Generar Constancia DC-3</span>
            </>
          )}
        </motion.button>
      </div>
    </motion.form>
  )
}

export default DC3Form