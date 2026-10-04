import { useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  closestCenter, DndContext, DragOverlay, KeyboardSensor, PointerSensor,
  useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ActionIcon } from '@mantine/core'
import { useReducedMotion } from '@mantine/hooks'
import { notifications } from '@mantine/notifications'
import { IconGripVertical } from '@tabler/icons-react'
import './SortableCards.css'

type Card = { id: string; name: string }
interface Props<T extends Card> {
  items: T[]
  label: string
  compact?: boolean
  onReorder: (ids: string[]) => Promise<unknown>
  renderCard: (item: T, handle: ReactNode) => ReactNode
}

function SortableCard({ item, disabled, reducedMotion, children }: {
  item: Card
  disabled: boolean
  reducedMotion: boolean
  children: (handle: ReactNode) => ReactNode
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    disabled,
    transition: reducedMotion ? null : { duration: 240, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
  })
  return (
    <div ref={setNodeRef} className={`sortable-card${isDragging ? ' sortable-card--dragging' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}>
      {children(
        <ActionIcon ref={setActivatorNodeRef} {...attributes} {...listeners}
          variant="subtle" color="gray" size="lg" className="sortable-handle"
          disabled={disabled} aria-label={`Переместить: ${item.name}`}
          title="Перетащите или нажмите пробел и используйте стрелки"
          onClick={event => { event.preventDefault(); event.stopPropagation() }}>
          <IconGripVertical size={20} />
        </ActionIcon>,
      )}
    </div>
  )
}

export function SortableCards<T extends Card>({ items, label, compact, onReorder, renderCard }: Props<T>) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [optimisticIds, setOptimisticIds] = useState<string[] | null>(null)
  const [saving, setSaving] = useState(false)
  const reducedMotion = !!useReducedMotion()
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const byId = new Map(items.map(item => [item.id, item]))
  const ordered = optimisticIds
    ? [...optimisticIds.flatMap(id => byId.has(id) ? [byId.get(id)!] : []), ...items.filter(item => !optimisticIds.includes(item.id))]
    : items
  const activeItem = items.find(item => item.id === activeId)

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null)
    if (!over || active.id === over.id || saving) return
    const from = ordered.findIndex(item => item.id === active.id)
    const to = ordered.findIndex(item => item.id === over.id)
    if (from < 0 || to < 0) return
    const ids = arrayMove(ordered, from, to).map(item => item.id)
    setOptimisticIds(ids)
    setSaving(true)
    void onReorder(ids).catch(() => {
      notifications.show({ title: 'Не удалось сохранить порядок', message: 'Проверьте соединение и попробуйте ещё раз.', color: 'red' })
    }).finally(() => {
      setOptimisticIds(null)
      setSaving(false)
    })
  }

  const nameOf = (id: string | number) => byId.get(String(id))?.name || 'Карточка'
  return (
    <section aria-label={label} aria-busy={saving}>
      <DndContext sensors={sensors} collisionDetection={closestCenter}
        onDragStart={({ active }) => setActiveId(String(active.id))}
        onDragCancel={() => setActiveId(null)} onDragEnd={handleDragEnd}
        accessibility={{
          screenReaderInstructions: { draggable: 'Чтобы переместить карточку, нажмите пробел, используйте стрелки и снова нажмите пробел. Escape отменяет перенос.' },
          announcements: {
            onDragStart: ({ active }) => `Поднята карточка ${nameOf(active.id)}.`,
            onDragOver: ({ active, over }) => over ? `${nameOf(active.id)}: позиция ${ordered.findIndex(item => item.id === over.id) + 1} из ${ordered.length}.` : 'За пределами списка.',
            onDragEnd: ({ active, over }) => over ? `${nameOf(active.id)}: перенос завершён.` : 'Перенос отменён.',
            onDragCancel: () => 'Перенос отменён.',
          },
        }}>
        <SortableContext items={ordered.map(item => item.id)} strategy={rectSortingStrategy}>
          <div className={`sortable-grid${compact ? ' sortable-grid--compact' : ''}`}>
            {ordered.map(item => (
              <SortableCard key={item.id} item={item} disabled={saving || items.length < 2} reducedMotion={reducedMotion}>
                {handle => renderCard(item, handle)}
              </SortableCard>
            ))}
          </div>
        </SortableContext>
        {createPortal(
          <DragOverlay dropAnimation={reducedMotion ? null : { duration: 240, easing: 'cubic-bezier(0.2, 0, 0, 1)' }}>
            {activeItem ? (
              <div className="sortable-preview" aria-hidden="true" ref={node => { if (node) node.inert = true }}>
                {renderCard(activeItem, <span className="sortable-preview-grip"><IconGripVertical size={20} /></span>)}
              </div>
            ) : null}
          </DragOverlay>, document.body,
        )}
      </DndContext>
    </section>
  )
}
