import { DATA_TYPES } from '@/constants'
import { TYPE_CONFIG } from '../typeConfig'
import TypeCard from '../components/TypeCard'
import Button from '@/components/ui/Button'
import { ArrowRight } from 'lucide-react'

export default function Step1TypeSelect({ selectedType, onSelect, onNext }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text">What type of data are you ingesting?</h2>
        <p className="text-sm text-muted mt-1">
          The data type determines how the dataset is structured, validated, and cataloged.
          Choose the one that best describes your data.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {DATA_TYPES.map((t) => (
          <TypeCard
            key={t.value}
            value={t.value}
            config={TYPE_CONFIG[t.value]}
            selected={selectedType === t.value}
            onSelect={onSelect}
          />
        ))}
      </div>

      <div className="flex justify-end pt-2">
        <Button
          onClick={onNext}
          disabled={!selectedType}
          rightIcon={<ArrowRight size={15} />}
        >
          Next: Enter Data
        </Button>
      </div>
    </div>
  )
}
