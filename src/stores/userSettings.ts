import { defineStore } from 'pinia'

export type EdgeType = {
    name: string
    color: string
    isSelected: boolean
}
export const useUserSettingsStore = defineStore('userSettings', {
    state: () => ({
        allEdgesTypes: [] as EdgeType[]
    })
})