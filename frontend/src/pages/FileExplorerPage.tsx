import { useState, useCallback } from 'react';
import { Tree } from 'react-arborist';
import type { NodeRendererProps } from 'react-arborist';
import {
  Box, Paper, Typography, Breadcrumbs, Button, IconButton,
  Stack, Divider, Chip, Menu, MenuItem, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Link,
} from '@mui/material';
import {
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  InsertDriveFile as FileIcon,
  PictureAsPdf as PdfIcon,
  TableChart as ExcelIcon,
  Description as DocIcon,
  Slideshow as PptIcon,
  CreateNewFolder as NewFolderIcon,
  Upload as UploadIcon,
  MoreVert as MoreIcon,
  NavigateNext as NextIcon,
} from '@mui/icons-material';
import { mockFolders, mockFiles } from '../data/mockData';
import type { FolderNode, FileMetadata } from '../types';

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function getMimeIcon(mimeType: string) {
  if (mimeType === 'application/pdf') return <PdfIcon sx={{ color: '#f44336' }} />;
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return <ExcelIcon sx={{ color: '#4caf50' }} />;
  if (mimeType.includes('word') || mimeType.includes('wordprocessingml')) return <DocIcon sx={{ color: '#1976d2' }} />;
  if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return <PptIcon sx={{ color: '#ff9800' }} />;
  return <FileIcon sx={{ color: '#9e9e9e' }} />;
}

interface TreeNodeData {
  id: string;
  name: string;
  children?: TreeNodeData[];
}

function folderToTreeNode(folder: FolderNode): TreeNodeData {
  return {
    id: folder.id,
    name: folder.name,
    children: folder.children?.map(folderToTreeNode),
  };
}

const treeData: TreeNodeData[] = mockFolders.map(folderToTreeNode);

function getAllFolders(nodes: FolderNode[]): FolderNode[] {
  return nodes.flatMap(n => [n, ...(n.children ? getAllFolders(n.children) : [])]);
}
const allFolders = getAllFolders(mockFolders);

function FolderTreeNode({ node, style, dragHandle }: NodeRendererProps<TreeNodeData>) {
  return (
    <Box
      ref={dragHandle}
      style={style}
      sx={{
        display: 'flex', alignItems: 'center', gap: 0.5, py: 0.5, px: 1,
        cursor: 'pointer', borderRadius: 1,
        bgcolor: node.isSelected ? 'primary.light' : 'transparent',
        color: node.isSelected ? 'primary.contrastText' : 'inherit',
        '&:hover': { bgcolor: node.isSelected ? 'primary.light' : 'action.hover' },
      }}
      onClick={() => node.select()}
    >
      {node.isOpen ? <FolderOpenIcon sx={{ fontSize: 18, color: '#ffa000' }} /> : <FolderIcon sx={{ fontSize: 18, color: '#ffa000' }} />}
      <Typography variant="body2" noWrap>{node.data.name}</Typography>
    </Box>
  );
}

export default function FileExplorerPage() {
  const [selectedFolderId, setSelectedFolderId] = useState<string>('f1');
  const [files, setFiles] = useState<FileMetadata[]>(mockFiles);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; file: FileMetadata | null } | null>(null);
  const [newFolderDialog, setNewFolderDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const selectedFolder = allFolders.find(f => f.id === selectedFolderId) || allFolders[0];
  const currentFiles = files.filter(f => f.folderId === selectedFolderId);

  const breadcrumbPath = selectedFolder?.path.split('\\') || [];

  const handleContextMenu = useCallback((e: React.MouseEvent, file: FileMetadata) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, file });
  }, []);

  const handleDeleteFile = () => {
    if (contextMenu?.file) {
      setFiles(prev => prev.filter(f => f.id !== contextMenu.file!.id));
    }
    setContextMenu(null);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    const newFiles: FileMetadata[] = droppedFiles.map((file, i) => ({
      id: `file${Date.now()}-${i}`,
      name: file.name,
      storagePath: `files\\${file.name}`,
      folderId: selectedFolderId,
      mimeType: file.type || 'application/octet-stream',
      size: file.size,
      uploaderUid: 'u1',
      createdAt: new Date().toISOString(),
    }));
    setFiles(prev => [...prev, ...newFiles]);
  }, [selectedFolderId]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5" fontWeight="bold">ファイル管理</Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<NewFolderIcon />} onClick={() => setNewFolderDialog(true)}>
            新規フォルダ
          </Button>
          <Button variant="contained" startIcon={<UploadIcon />} component="label">
            ファイルアップロード
            <input type="file" hidden multiple onChange={e => {
              const fs = Array.from(e.target.files || []);
              const newFiles: FileMetadata[] = fs.map((file, i) => ({
                id: `file${Date.now()}-${i}`,
                name: file.name,
                storagePath: `files\\${file.name}`,
                folderId: selectedFolderId,
                mimeType: file.type,
                size: file.size,
                uploaderUid: 'u1',
                createdAt: new Date().toISOString(),
              }));
              setFiles(prev => [...prev, ...newFiles]);
            }} />
          </Button>
        </Stack>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, height: 'calc(100vh - 200px)' }}>
        {/* Folder tree */}
        <Paper sx={{ width: 260, overflow: 'auto', flexShrink: 0, p: 1 }}>
          <Typography variant="subtitle2" sx={{ px: 1, py: 0.5, fontWeight: 'bold' }}>フォルダツリー</Typography>
          <Divider sx={{ mb: 1 }} />
          <Tree
            data={treeData}
            onSelect={nodes => {
              if (nodes.length > 0) setSelectedFolderId(nodes[0].id);
            }}
            width={240}
            height={500}
            indent={16}
            rowHeight={32}
          >
            {FolderTreeNode}
          </Tree>
        </Paper>

        {/* File list */}
        <Paper sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {/* Breadcrumb */}
          <Breadcrumbs separator={<NextIcon fontSize="small" />} sx={{ mb: 2 }}>
            {breadcrumbPath.map((segment, i) => (
              i === breadcrumbPath.length - 1
                ? <Typography key={i} variant="body2" fontWeight="bold">{segment}</Typography>
                : <Link key={i} href="#" underline="hover" variant="body2" color="text.secondary">{segment}</Link>
            ))}
          </Breadcrumbs>

          {/* Drop zone */}
          <Box
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            sx={{
              border: dragOver ? '2px dashed #1976d2' : '2px dashed transparent',
              borderRadius: 1,
              bgcolor: dragOver ? 'primary.50' : 'transparent',
              transition: 'all 0.2s',
              minHeight: 40,
              mb: 1,
            }}
          >
            {dragOver && (
              <Box sx={{ textAlign: 'center', py: 2 }}>
                <Typography color="primary">ここにファイルをドロップ</Typography>
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {currentFiles.length} 件のファイル
            </Typography>
          </Box>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell sx={{ fontWeight: 'bold' }}>ファイル名</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>種類</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>サイズ</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>アップロード日</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {currentFiles.map(file => (
                  <TableRow
                    key={file.id}
                    hover
                    onContextMenu={e => handleContextMenu(e, file)}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getMimeIcon(file.mimeType)}
                        <Typography variant="body2">{file.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={file.mimeType === 'application/pdf' ? 'PDF' : file.mimeType.includes('spreadsheet') || file.mimeType.includes('excel') ? 'Excel' : file.mimeType.includes('word') ? 'Word' : file.mimeType.includes('powerpoint') ? 'PPT' : 'ファイル'}
                        size="small" variant="outlined"
                      />
                    </TableCell>
                    <TableCell>{formatSize(file.size)}</TableCell>
                    <TableCell>{new Date(file.createdAt).toLocaleDateString('ja-JP')}</TableCell>
                    <TableCell>
                      <IconButton size="small" onClick={e => handleContextMenu(e as unknown as React.MouseEvent, file)}>
                        <MoreIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {currentFiles.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography color="text.secondary" py={4}>
                        このフォルダにファイルはありません
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>

      {/* Context menu */}
      <Menu
        open={Boolean(contextMenu)}
        onClose={() => setContextMenu(null)}
        anchorReference="anchorPosition"
        anchorPosition={contextMenu ? { top: contextMenu.y, left: contextMenu.x } : undefined}
      >
        <MenuItem onClick={() => setContextMenu(null)}>名前の変更</MenuItem>
        <MenuItem onClick={handleDeleteFile} sx={{ color: 'error.main' }}>削除</MenuItem>
        <MenuItem onClick={() => setContextMenu(null)}>ダウンロード</MenuItem>
      </Menu>

      {/* New folder dialog */}
      <Dialog open={newFolderDialog} onClose={() => setNewFolderDialog(false)}>
        <DialogTitle>新規フォルダ作成</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus label="フォルダ名" fullWidth sx={{ mt: 1 }}
            value={newFolderName} onChange={e => setNewFolderName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewFolderDialog(false)}>キャンセル</Button>
          <Button variant="contained" onClick={() => { setNewFolderName(''); setNewFolderDialog(false); }}>作成</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
