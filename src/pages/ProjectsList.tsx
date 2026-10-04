import { SortableCards } from '../components/SortableCards'
import { useSaveOrder } from '../hooks/useSaveOrder'
import { Container, Title, Button, Text, Group, Card, UnstyledButton } from '@mantine/core'
import { useState } from 'react'
import { useProjects } from '../hooks/useProjects'
import { ProjectCard } from '../components/ProjectCard'
import { ProjectFormModal } from '../components/ProjectFormModal'
import { useMediaQuery } from '@mantine/hooks'
import { useCategories } from '../hooks/useCategories'
import { CategoryFormModal } from '../components/CategoryFormModal'

interface Project {
  id: string
  name: string
  description?: string
  totalTime: number
  categoryId?: string
}

export function ProjectsList() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [createCategoryModalOpened, setCreateCategoryModalOpened] = useState(false)
  const [createModalOpened, setCreateModalOpened] = useState(false)
  const [editingProject, setEditingProject] = useState<{
    id: string
    name: string
    description?: string
  } | null>(null)
  
  const isMobile = useMediaQuery('(max-width: 768px)')
  const {
    projects,
    isLoadingProjects,
    createProject,
    updateProject,
    deleteProject,
    isCreating,
    isUpdating,
    formatTime,
  } = useProjects()
  const { categories, createCategory, isCreatingCategory } = useCategories()

  const saveProjectsOrder = useSaveOrder('projects', ['projects'])
  const saveCategoriesOrder = useSaveOrder('categories', ['categories'])

  const filteredProjects = selectedCategory
    ? projects?.filter((project: Project) => project.categoryId === selectedCategory)
    : projects

  if (isLoadingProjects) {
    return (
      <Container>
        <Text>Загрузка...</Text>
      </Container>
    )
  }

  return (
    <Container size="lg" px={isMobile ? 'xs' : 'md'}>
      <Group justify="space-between" mb="md">
        <Title order={isMobile ? 2 : 1}>Проекты</Title>
        <Group>
          <Button 
            variant="light"
            onClick={() => setCreateCategoryModalOpened(true)}
          >
            Создать категорию
          </Button>
          <Button onClick={() => setCreateModalOpened(true)}>
            {isMobile ? '+' : 'Создать проект'}
          </Button>
        </Group>
      </Group>

      {!!categories?.length && (
        <div style={{ marginBottom: 24 }}>
          <Group justify="space-between" mb="xs">
            <Text size="sm" fw={500}>Категории</Text>
            <Button size="xs" variant={!selectedCategory ? 'filled' : 'subtle'} onClick={() => setSelectedCategory(null)}>Все проекты</Button>
          </Group>
          <SortableCards items={categories} label="Категории" compact onReorder={saveCategoriesOrder}
            renderCard={(category, handle) => (
              <Card withBorder radius="md" padding="xs" bg={selectedCategory === category.id ? 'var(--mantine-color-blue-light)' : undefined}>
                <Group wrap="nowrap" gap="xs">
                  {handle}
                  <UnstyledButton className="category-filter" aria-pressed={selectedCategory === category.id}
                    onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}>
                    <Text size="sm" fw={500}>{category.name}</Text>
                  </UnstyledButton>
                </Group>
              </Card>
            )}
          />
        </div>
      )}
      <Text size="xs" c="dimmed" mb="sm">Перетаскивайте карточки за значок ⋮⋮, чтобы изменить порядок.</Text>
      <SortableCards items={(filteredProjects || []) as Project[]} label="Проекты" onReorder={saveProjectsOrder}
        renderCard={(project, handle) => (
          <ProjectCard project={project} dragHandle={handle} onDelete={deleteProject}
            onEdit={setEditingProject} formatTime={formatTime} />
        )}
      />
      {filteredProjects?.length === 0 && <Text c="dimmed" ta="center" mt="lg">В этой категории пока нет проектов</Text>}

      <ProjectFormModal
        opened={createModalOpened}
        onClose={() => setCreateModalOpened(false)}
        onSubmit={(data) => {
          createProject(data)
          setCreateModalOpened(false)
        }}
        isLoading={isCreating}
        mode="create"
      />

      <ProjectFormModal
        opened={!!editingProject}
        onClose={() => setEditingProject(null)}
        onSubmit={(data) => {
          if (editingProject) {
            updateProject({ id: editingProject.id, data })
            setEditingProject(null)
          }
        }}
        isLoading={isUpdating}
        initialData={editingProject || undefined}
        mode="edit"
      />

      <CategoryFormModal
        opened={createCategoryModalOpened}
        onClose={() => setCreateCategoryModalOpened(false)}
        onSubmit={(data) => {
          createCategory(data)
          setCreateCategoryModalOpened(false)
        }}
        isLoading={isCreatingCategory}
      />
    </Container>
  )
} 