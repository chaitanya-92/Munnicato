import React from 'react';
import { Pencil, Trash2, ExternalLink } from 'lucide-react';
import ActionMenu from '../../components/ui/ActionMenu.jsx';
export default function VideoSessionMenu({record,onEdit,onDelete,audio=false}) {
  return <ActionMenu label={(audio?'Actions for ':'More actions for ')+record.title} items={[
    {label:'Edit details',ariaLabel:'Edit recording '+record.title,icon:Pencil,onClick:()=>onEdit(record)},
    ...(record.driveUrl?[{label:'Open in Drive',ariaLabel:'Open '+record.title+' in Google Drive',icon:ExternalLink,href:record.driveUrl}]:[]),
    {label:'Delete',ariaLabel:'Delete recording '+record.title,icon:Trash2,danger:true,onClick:()=>onDelete(record)}
  ]}/>;
}
