import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Card } from 'primereact/card';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Button } from 'primereact/button';
import { OverlayPanel } from 'primereact/overlaypanel';
import { InputNumber } from 'primereact/inputnumber';
import { Artwork } from '../types/artwork';
import { fetchArtworks, transformArtwork } from '../services/artworkService';
import { useSelectionManager } from '../hooks/useSelectionManager';

export const ArtworksTable = () => {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [rowsPerPage] = useState(12);
  const [bulkSelectCount, setBulkSelectCount] = useState<number | null>(null);

  const overlayPanelRef = useRef<OverlayPanel>(null);

  const {
    isSelected,
    toggleSelection,
    selectPage,
    deselectPage,
    applyBulkSelection,
    getSelectedOnPage,
    isPageFullySelected,
    autoSelectForBulk,
    totalSelectedCount,
  } = useSelectionManager();

  const loadArtworks = async (page: number) => {
    setLoading(true);
    try {
      const response = await fetchArtworks(page);
      const transformedData = transformArtwork(response.data);
      setArtworks(transformedData);
      setTotalRecords(response.pagination.total);

      autoSelectForBulk(transformedData);
    } catch (error) {
      console.error('Error fetching artworks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArtworks(currentPage);
  }, [currentPage]);

  const onPageChange = (event: any) => {
    setCurrentPage(event.page + 1);
  };

  const onSelectionChange = (e: any) => {
    const newSelection = e.value as Artwork[];
    const currentSelection = getSelectedOnPage(artworks);

    if (newSelection.length > currentSelection.length) {
      const added = newSelection.find(
        item => !currentSelection.some(sel => sel.id === item.id)
      );
      if (added) toggleSelection(added.id);
    } else if (newSelection.length < currentSelection.length) {
      const removed = currentSelection.find(
        item => !newSelection.some(sel => sel.id === item.id)
      );
      if (removed) toggleSelection(removed.id);
    }
  };

  const handleSelectAll = (e: any) => {
    if (e.checked) {
      selectPage(artworks);
    } else {
      deselectPage(artworks);
    }
  };

  const handleBulkSelect = () => {
    if (bulkSelectCount && bulkSelectCount > 0) {
      applyBulkSelection(bulkSelectCount);
      overlayPanelRef.current?.hide();
      loadArtworks(currentPage);
    }
  };

  const selectedArtworks = getSelectedOnPage(artworks);
  const isAllSelected = isPageFullySelected(artworks);

  const headerTemplate = (
    <div className="flex align-items-center gap-2">
      <input
        type="checkbox"
        checked={isAllSelected}
        onChange={(e) => handleSelectAll({ checked: e.target.checked })}
        className="p-checkbox-box"
        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
      />
      <Button
        icon="pi pi-chevron-down"
        className="p-button-text p-button-sm"
        onClick={(e) => overlayPanelRef.current?.toggle(e)}
        style={{ padding: '0.25rem 0.5rem' }}
      />
      <OverlayPanel ref={overlayPanelRef} className="bulk-select-overlay">
        <div className="flex flex-column gap-3" style={{ width: '250px' }}>
          <label htmlFor="bulk-select-input" className="font-semibold text-sm">
            Select number of rows
          </label>
          <InputNumber
            id="bulk-select-input"
            value={bulkSelectCount}
            onValueChange={(e) => setBulkSelectCount(e.value)}
            placeholder="Enter count"
            min={0}
            className="w-full"
          />
          <Button
            label="Apply"
            onClick={handleBulkSelect}
            className="p-button-sm"
            disabled={!bulkSelectCount || bulkSelectCount <= 0}
          />
        </div>
      </OverlayPanel>
    </div>
  );

  if (loading && artworks.length === 0) {
    return (
      <div className="flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <ProgressSpinner />
      </div>
    );
  }

  return (
    <Card className="artworks-card">
      <div className="mb-3 flex justify-content-between align-items-center">
        <div className="text-xl font-semibold text-700">
          Selected: <span className="text-primary">{totalSelectedCount}</span>
        </div>
      </div>

      <DataTable
        value={artworks}
        selection={selectedArtworks}
        onSelectionChange={onSelectionChange}
        dataKey="id"
        paginator
        rows={rowsPerPage}
        totalRecords={totalRecords}
        lazy
        first={(currentPage - 1) * rowsPerPage}
        onPage={onPageChange}
        loading={loading}
        className="artworks-datatable"
        scrollable
        scrollHeight="600px"
        stripedRows
        rowHover
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
        currentPageReportTemplate="Page {currentPage} of {totalPages}"
      >
        <Column
          selectionMode="multiple"
          headerStyle={{ width: '3rem' }}
          header={headerTemplate}
        />
        <Column field="title" header="Title" style={{ minWidth: '250px' }} />
        <Column
          field="place_of_origin"
          header="Place of Origin"
          style={{ minWidth: '200px' }}
          body={(rowData) => rowData.place_of_origin || '-'}
        />
        <Column
          field="artist_display"
          header="Artist"
          style={{ minWidth: '250px' }}
          body={(rowData) => rowData.artist_display || '-'}
        />
        <Column
          field="inscriptions"
          header="Inscriptions"
          style={{ minWidth: '200px' }}
          body={(rowData) => rowData.inscriptions || '-'}
        />
        <Column
          field="date_start"
          header="Date Start"
          style={{ minWidth: '120px' }}
          body={(rowData) => rowData.date_start || '-'}
        />
        <Column
          field="date_end"
          header="Date End"
          style={{ minWidth: '120px' }}
          body={(rowData) => rowData.date_end || '-'}
        />
      </DataTable>
    </Card>
  );
};
