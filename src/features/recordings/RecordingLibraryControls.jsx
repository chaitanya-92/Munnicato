import React from 'react';
import { RefreshCw } from 'lucide-react';
import SearchField from '../../components/ui/SearchField.jsx';
import SelectControl from '../../components/ui/SelectControl.jsx';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import { RECORDING_SORT_OPTIONS, RECORDING_PAGE_SIZE } from '../../config/recordingFilters.js';
export function RecordingSearch({search,setSearch,setVisibleCount,className=''}) {
 return <SearchField className={className} label="Search recordings" placeholder="Search recordings" value={search} onChange={value=>{setSearch(value);setVisibleCount(RECORDING_PAGE_SIZE);}}/>;
}
export function RecordingSort({sort,setSort,setVisibleCount,className=''}) {
 return <SelectControl className={className} size="small" label="Sort recordings" value={sort} options={RECORDING_SORT_OPTIONS} onChange={value=>{setSort(value);setVisibleCount(RECORDING_PAGE_SIZE);}}/>;
}
export function RecordingRefresh({load,loading,disabled=false,compact=false}) {
 return <AsyncButton icon={RefreshCw} pending={loading} pendingLabel={compact?'':'Loading…'} className={'btn btn-outline btn-sm'+(compact?' btn-square':'')} disabled={disabled} aria-label={compact?'Refresh recordings':loading?'Loading recordings':'Refresh'} onClick={load}>{compact?null:'Refresh'}</AsyncButton>;
}
